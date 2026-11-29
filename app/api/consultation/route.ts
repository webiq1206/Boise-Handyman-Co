import { after, NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { consultationRequests } from "@/shared/schema";
import { saveAcceptedLead } from "@/server/services/acceptedLead";
import { clientKeyFrom, rateLimit } from "@/lib/rateLimit";
import { classifyLeadSpam } from "@/server/services/leadSpam";
import { getUncachableEmailClient } from "@/server/services/emailTransport";
import { SITE_CONFIG } from "@/shared/siteConfig";
import {
  htmlToPlainText,
  getAdminRecipientEmails,
  formatFromAddress,
  getReplyToAddress,
} from "@/server/services/emailLayout";
import { leadConfirmationPlainText } from "@/server/services/scheduleEmail";
import {
  buildAdminEmailHtml,
  buildCustomerEmailHtml,
  buildAdminSubject,
  buildCustomerSubject,
  formatLeadReplyTo,
  type PropertyEnrichment,
} from "@/server/services/consultationEmail";
import type { PropertyProfile } from "@/shared/propertyProfile";
import {
  consultationBodySchema,
  withPreferredContact,
} from "@/server/services/consultationRequest";
import { detailsSecret, issueDetailsToken } from "@/server/services/consultationDetails";
import { forwardToLeadDashboard } from "@/server/services/leadDashboardForward";
import { forwardConsultationToP5Intake, type P5BridgeResult } from "@/server/services/p5IntakeBridge";
import { scheduleTeamEmail } from "@/server/services/teamEmailGate";
import { buildRequestTeamNotes } from "@/server/services/consultationTeamNotes";
import { buildLeadPropertyRecord, buildLeadNotes } from "@/server/services/leadRecord";

// The body schema lives in server/services/consultationRequest.ts so the full
// request and the "Have us call you" callback shape are tested without a
// database (tests/consultation-request.test.ts).
const bodySchema = consultationBodySchema;

/** Short stable hash of the visitor's own words, so a second, different list is its own request. */
function listFingerprint(message: string | undefined): string {
  const words = (message ?? "").toLowerCase().replace(/\s+/g, " ").trim();
  return words ? createHash("sha256").update(words).digest("hex").slice(0, 16) : "";
}

/*
 * Local estimators retired (owner, 29 November 2026: "Absolutely nothing can
 * use the old original estimators"). This route once recomputed a planning
 * range with this site's own engine and carried it into the saved row, both
 * emails, the lead dashboard and the p5 intake. It no longer reads, computes,
 * stores or forwards any price: a posted `estimate` is ignored. The request,
 * the emails, the lead dashboard forward, the p5 bridge and the uploads are
 * unchanged.
 */

export async function POST(request: NextRequest) {
  try {
    // JSON only. Files follow the saved request one upload each
    // (/api/consultation/files), so an upload can never delay or lose the lead.
    const raw: unknown = await request.json();
    const parsed = bodySchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid request", errors: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (classifyLeadSpam({ honeypot: data.website, name: data.name, message: data.message }).spam)
      return NextResponse.json({ success: true, accepted: false, duplicate: true });
    const limit = rateLimit(clientKeyFrom(request.headers, "consultation"), 8, 10 * 60 * 1000);
    if (!limit.ok) return NextResponse.json({ message: "Please wait a few minutes before trying again." }, { status: 429 });

    // The pending-files line is added by the schema; the duplicate scope reads
    // the visitor's own words only.
    const listScope = listFingerprint(parsed.data.message?.split("\n\nFiles: ")[0]);

    const savedRow: { id: string | null } = { id: null };
    const accepted = await saveAcceptedLead(db, {
      inquiryId: data.inquiryId,
      route: "consultation",
      contact: { email: data.email, phone: data.phone },
      // A callback is its own request: asking for a call after sending a list
      // (or the other way round) must not read as a duplicate of the first.
      // The one-screen form sends no address or job type by default, so the
      // list itself (normalised, hashed) keeps a second, different list from
      // the same person this month from reading as a duplicate of the first.
      // The same list sent twice still is one.
      scope: `${data.requestKind === "callback" ? "callback|" : ""}${data.projectType}|${data.address || data.zip || (data.propertyProfile as { city?: string } | null)?.city || ""}|${listScope}`,
      metadata: {
        hasAttribution: Boolean(data.attribution),
        preferredContact: data.preferredContact,
        requestKind: data.requestKind,
        files: data.filesPending ?? 0,
      },
      saveLead: async (tx) => {
        const profile = data.propertyProfile as Record<string, unknown> | null | undefined;
        const [saved] = await tx.insert(consultationRequests).values({
          name: data.name,
          phone: data.phone,
          email: data.email,
          zip: data.zip || "",
          address: data.address,
          city: (profile?.city as string) || null,
          propertyProfile: (data.propertyProfile as PropertyProfile | null) ?? null,
          projectType: data.projectType,
          message: data.message || null,
        }).returning({ id: consultationRequests.id });
        savedRow.id = saved?.id ?? null;
      },
    });
    if (!accepted.accepted) {
      if (accepted.duplicate) return NextResponse.json({ success: true, accepted: false, duplicate: true });
      return NextResponse.json({ message: "We could not save your request. Please try again." }, { status: 503 });
    }

    // HubSpot contact + mapped deal + the team's "New lead" email live on p5
    // intake. Started as soon as the lead is durable so it overlaps the rest,
    // and kept alive with after() so the visitor response does not wait on it.
    // Failures stay inside the bridge and cannot change this status. Its
    // answer says whether p5's team email went, which only this site's own
    // team email waits for (further down, inside after()).
    const location = (data.propertyProfile as PropertyProfile | null) ?? null;
    let bridge: Promise<P5BridgeResult> | null = null;
    try {
      bridge = forwardConsultationToP5Intake({
        attribution: data.attribution,
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        city: location?.city,
        zip: data.zip || location?.zip,
        projectType: data.projectType,
        // The p5 intake has no contact-preference field, so the visitor's
        // choice (Call me, Text me, Email me) rides at the end of the summary.
        message: withPreferredContact(data.message, data.requestKind, data.preferredContact),
        inquiryId: data.inquiryId,
        requestKind: data.requestKind,
        preferredContact: data.preferredContact,
        bestTime: data.requestKind === "callback" ? data.bestTimeToCall : undefined,
        submissionKind: "initial",
        // What only this site knows, for p5's team email: the parcel record
        // and where the request is kept. No price of any kind.
        teamNotes: buildRequestTeamNotes({
          profile: (data.propertyProfile as PropertyEnrichment | null) ?? null,
          requestId: savedRow.id,
        }),
      });
      after(() => bridge);
    } catch (bridgeErr) {
      console.error("[p5-intake] Could not schedule HubSpot bridge:", bridgeErr);
    }

    // Same complete record as the estimate-gate path, so a lead looks identical
    // in the CRM regardless of which form produced it. Address may be empty when
    // the enquiry is from someone still shopping for a lot.
    const crmLead = {
      name: data.name,
      phone: data.phone,
      email: data.email,
      address: data.address,
      zip: data.zip,
      projectType: data.projectType,
      message: data.message,
      preferredContact: data.preferredContact,
      requestKind: data.requestKind,
    };
    const crmProfile = (data.propertyProfile as PropertyEnrichment | null) ?? null;

    forwardToLeadDashboard({
      fullName: data.name,
      email: data.email,
      phone: data.phone,
      // Field names must match the dashboard's externalLeadSchema exactly; it
      // strips anything it does not recognise rather than erroring.
      propertyAddress: data.address || undefined,
      city: (data.propertyProfile as { city?: string; state?: string; zip?: string } | null)?.city || undefined,
      state: (data.propertyProfile as { city?: string; state?: string; zip?: string } | null)?.state || undefined,
      zip: data.zip || (data.propertyProfile as { city?: string; state?: string; zip?: string } | null)?.zip || undefined,
      projectTypes: data.projectType ? [data.projectType] : [],
      finalNotes: data.message || undefined,
      // Zoning, lot size, assessed value, owner and occupancy as structured
      // fields, alongside the same rows the admin email renders.
      property: buildLeadPropertyRecord(crmProfile),
      // The readable record: contact, the homeowner's words, the parcel.
      estimateSummary: buildLeadNotes(crmLead, crmProfile),
      source: "boisehandyman.co",
    });

    if (!data.skipEmail) {
      const lead = {
        name: data.name,
        phone: data.phone,
        email: data.email,
        address: data.address,
        zip: data.zip,
        projectType: data.projectType,
        message: data.message,
        preferredContact: data.preferredContact,
        requestKind: data.requestKind,
      };
      const enrichment = (data.propertyProfile as PropertyEnrichment | null) ?? null;

      // ---- Admin / internal-team email --------------------------------------
      // One team email per request (owner, 17 November 2026). p5 sends the
      // team's "New lead" email, so this one is the fallback: it is decided
      // inside after(), once the bridge has answered, and never on the
      // visitor's path. p5 confirmed "sent": the shared family inbox is left
      // out and any other admin recipient still gets it. Anything else
      // (failed, none, no answer, nothing forwarded): everyone gets it, as
      // before. Reply-To is the LEAD, so hitting Reply in any mail client goes
      // straight to the customer.
      const teamEmailNow = scheduleTeamEmail(after, {
        label: "consultation",
        bridge,
        recipients: () => getAdminRecipientEmails(SITE_CONFIG.email),
        send: async (adminEmail) => {
          const { client, fromEmail } = await getUncachableEmailClient();
          const adminHtml = buildAdminEmailHtml(lead, enrichment);
          const adminResult = await client.emails.send({
            from: formatFromAddress(fromEmail),
            // No reply-to-the-lead shortcut when they didn't leave an email -
            // the admin email body still shows their preferred contact method.
            replyTo: data.email ? formatLeadReplyTo(data.name, data.email) : undefined,
            to: adminEmail,
            subject: buildAdminSubject(lead),
            html: adminHtml,
            text: htmlToPlainText(adminHtml),
          });
          if (adminResult?.error) {
            console.error(
              `[consultation] Admin email to ${adminEmail} failed:`,
              JSON.stringify(adminResult.error)
            );
          }
        },
      });
      // Only when after() could not take it: the email goes to everyone now.
      if (teamEmailNow) await teamEmailNow;

      // ---- Customer / lead email ------------------------------------------
      // On the visitor's path as before: it never waits on p5.
      // A plain acknowledgement, no price. Skipped entirely when the visitor
      // chose to be reached by phone/text and never gave an email address.
      if (data.email) {
        try {
          const { client, fromEmail } = await getUncachableEmailClient();
          const customerHtml = buildCustomerEmailHtml(lead);
          const customerResult = await client.emails.send({
            from: formatFromAddress(fromEmail),
            replyTo: getReplyToAddress(),
            to: data.email,
            subject: buildCustomerSubject(),
            html: customerHtml,
            text: leadConfirmationPlainText(customerHtml),
          });
          if (customerResult?.error) {
            console.error(
              `[consultation] Customer email to ${data.email} failed:`,
              JSON.stringify(customerResult.error)
            );
          }
        } catch (emailErr) {
          console.error("[consultation] Email send failed:", emailErr);
        }
      }
    }

    // Step 2 ("Help us prepare") and the file uploads add to this same request.
    // The token is signed with a server secret and lives two hours; without a
    // secret the form says to text the files instead.
    const secret = detailsSecret();
    const requestId = savedRow.id;
    const followUp =
      requestId && secret ? { requestId, ...issueDetailsToken({ requestId, inquiryId: data.inquiryId }, secret) } : {};
    return NextResponse.json({ success: true, accepted: true, duplicate: false, ...followUp });
  } catch (err) {
    console.error("[consultation] Error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
