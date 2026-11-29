/**
 * Team notes for the p5 intake (owner decisions, 17 and 29 November 2026).
 *
 * When p5 confirms its own team email, this site's team email is not sent to
 * the shared inbox, so what only this site knows travels in the p5 email, as
 * `team_notes` ("From the website"): where this site keeps the request and
 * the county parcel record.
 *
 * Local estimators retired (owner, 29 November 2026: "Absolutely nothing can
 * use the old original estimators"). This file once also built a planning
 * range, its split by trade, an internal cost breakdown and an `estimate` for
 * QuickBooks from this site's own engine. None of that is built or sent any
 * more: a request carries no price. A price reaches p5 only from the instant
 * estimator (it runs there) or the shared document estimator.
 *
 * Every line is `Label: value` on one line. Nothing the bridge already sends
 * is repeated (name, phone, email, address, project type, message, timing,
 * files, attribution). No cost, margin, markup, profit, contingency or
 * overhead line belongs here (p5 withholds any line that names one).
 */
import {
  LEADS_DASHBOARD_URL,
  buildPropertyRows,
  type PropertyEnrichment,
} from "@/server/services/consultationEmail";
import { teamNoteLines } from "@/server/services/p5IntakeBridge";

/** Where this site keeps the request: the dashboard the team works from, and the saved row. */
function recordNotes(requestId: string | null | undefined): string[] {
  return [
    `Lead dashboard: ${LEADS_DASHBOARD_URL}`,
    ...(requestId ? [`Site request id: ${requestId} (boisehandyman.co consultation_requests)`] : []),
  ];
}

export type RequestTeamNotesInput = {
  profile?: PropertyEnrichment | null;
  /** The saved consultation_requests row. */
  requestId?: string | null;
};

/**
 * Step 1 (request or callback). Never throws: a note that cannot be built is
 * left out, the request is still forwarded.
 */
export function buildRequestTeamNotes(input: RequestTeamNotesInput): string[] {
  const lines = recordNotes(input.requestId);
  try {
    if (input.profile) {
      lines.push(...buildPropertyRows(input.profile).map(([label, value]) => `${label}: ${value}`));
    }
  } catch (err) {
    console.error("[p5-intake] Could not build the parcel notes:", err);
  }
  return teamNoteLines(lines);
}

/**
 * Step 2 ("Details added"). What was added already travels in the post itself
 * (the DETAILS ADDED block, the timing and every file link), so the notes only
 * say where this site keeps the request.
 */
export function buildDetailsTeamNotes(input: { requestId?: string | null }): string[] {
  return teamNoteLines(recordNotes(input.requestId));
}
