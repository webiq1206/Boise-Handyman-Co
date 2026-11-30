import {estimatorContinuation} from "@/lib/p5/legacyContinuation";
/**
 * Tool layer for the site's chat assistant.
 *
 * Local estimators are retired. The assistant has no pricing tool and
 * this file imports no pricing engine. The form at /instant-estimate is
 * intake only and shows no price: the visitor sends details and photos, and
 * the team follows up with a price. A request to a person continues
 * in /estimate, which carries the chat's notes. The assistant can look up
 * business facts and hand the conversation on. Nothing else.
 *
 * The three tool names an older conversation may still call
 * (calculate_estimate, price_re10_repairs, submit_lead) answer with the same
 * continuation and never with a price.
 */
import { z } from "zod";
import { randomUUID } from "crypto";
import type Anthropic from "@anthropic-ai/sdk";
import { SERVICES, SERVICE_AREA_CITIES, SERVICE_AREA_COUNTIES } from "@/shared/contentData";
import { HOW_WE_BUILD_STEPS } from "@/shared/siteContent";
import { SITE_CONFIG } from "@/shared/siteConfig";

/** Where a visitor sends details and photos. The assistant never states a price. */
export const INSTANT_ESTIMATE_PATH = "/instant-estimate";

const businessInfoSchema = z.object({
  topic: z.enum(["services", "service_areas", "process", "contact", "company"]),
});

const submitLeadSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  zip: z.string().optional(),
  buildArea: z.string().optional(),
  notes: z.string().optional(),
});

export const ASSISTANT_TOOLS: Anthropic.Messages.Tool[] = [
  {
    name: "continue_project",
    description:
      "Hand the conversation on. Returns where the visitor goes next: /instant-estimate to send details and photos (intake only, no price on screen; the team follows up with a price), or the project request for a person. Returns no price and sends no lead.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "get_business_info",
    description:
      "Look up verified facts about Boise Handyman Co: services offered, service areas, how the process works, and contact details. Use this instead of recalling facts from memory.",
    input_schema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          enum: ["services", "service_areas", "process", "contact", "company"],
        },
      },
      required: ["topic"],
    },
  },
];

/* ───────────────────────────────────────────────────────────── executors */

/** The one answer every retired pricing or lead tool gives: where to go, never a number. */
function continuation(): string {
  return JSON.stringify({ ...estimatorContinuation(), instantEstimate: INSTANT_ESTIMATE_PATH });
}

function executeGetBusinessInfo(input: unknown): string {
  const parsed = businessInfoSchema.safeParse(input);
  if (!parsed.success) return JSON.stringify({ error: "Invalid topic" });

  switch (parsed.data.topic) {
    case "services":
      return JSON.stringify({
        services: SERVICES.map((s) => ({
          name: s.name,
          description: s.shortDescription,
          page: `/services/${s.slug}`,
        })),
        note: "No starting prices are published. Each job is priced case by case after we review the scope, with a written price before work starts.",
      });
    case "service_areas":
      return JSON.stringify({
        serviceArea: SITE_CONFIG.address.serviceArea,
        cities: SERVICE_AREA_CITIES.map((c) => ({ name: c.name, county: c.county === "ada" ? "Ada County" : "Canyon County" })),
        counties: [...SERVICE_AREA_COUNTIES],
      });
    case "process":
      return JSON.stringify({
        steps: HOW_WE_BUILD_STEPS.map((s) => ({ step: s.number, title: s.title, description: s.desc })),
      });
    case "contact":
      return JSON.stringify({
        phone: SITE_CONFIG.phone,
        email: SITE_CONFIG.email,
        location: SITE_CONFIG.address.cityState,
        serviceArea: SITE_CONFIG.address.serviceArea,
        consultationPage: "/consultation",
        instantEstimatePage: INSTANT_ESTIMATE_PATH,
        projectRequestPage: "/estimate",
      });
    case "company":
      return JSON.stringify({
        name: SITE_CONFIG.name,
        legalName: SITE_CONFIG.legalName,
        location: SITE_CONFIG.address.cityState,
        serviceArea: SITE_CONFIG.address.serviceArea,
        summary:
          "Local handyman service for small repair, maintenance, and install jobs across the Treasure Valley. Upfront quotes before work starts, an agreed arrival time rather than a half-day window, most jobs done in one trip. Idaho Registered Contractor #8381215, insured.",
      });
  }
}

/**
 * The request the chat would hand to the consultation route. It never carries
 * a price: `estimate` is always null.
 */
export function buildAssistantLeadRequest(
  data: z.infer<typeof submitLeadSchema>,
  projectType: string,
  _estimate?: undefined,
  inquiryId = randomUUID(),
) {
  return {
    endpoint: "/api/consultation",
    body: {
      name: data.name,
      email: data.email,
      phone: data.phone ?? "",
      preferredContact: "email" as const,
      address: "",
      zip: data.zip,
      projectType,
      message: [
        "Submitted via assistant chat",
        data.buildArea ? `Job location: ${data.buildArea}` : null,
        data.notes ?? null,
      ].filter(Boolean).join(" | "),
      estimate: null,
      inquiryId,
      website: "",
    },
  };
}

export async function executeAssistantTool(
  name: string,
  input: unknown,
  _origin: string,
): Promise<string> {
  switch (name) {
    case "get_business_info":
      return executeGetBusinessInfo(input);
    case "continue_project":
    // Retired names an older conversation may still send.
    case "calculate_estimate":
    case "price_re10_repairs":
    case "submit_lead":
      return continuation();
    default:
      return JSON.stringify({ error: `Unknown tool: ${name}` });
  }
}
