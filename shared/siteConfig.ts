/**
 * Central site configuration - NAP, URLs, and contact strings.
 * Override via env for staging; replace placeholder values before launch.
 */
import { SERVICE_AREA_LINE } from "./contentData";

const DEFAULT_PHONE = "(208) 477-1169";
const DEFAULT_PHONE_TEL = "2084771169";

/** Call links use E.164. Visible copy stays on SITE_CONFIG.phone. */
function businessTelHref(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  return national.length === 10 ? `tel:+1${national}` : "tel:+12084771169";
}
const DEFAULT_EMAIL = "hello@boisehandyman.co";
// This site now lives on its own domain. The old general-contractor site was
// duplicated and rebuilt as Boise Handyman Co, which runs at boisehandyman.co;
// the general-contracting business remains on its original domain. Every
// canonical, sitemap entry, OG URL, schema @id, and absolute link is built from
// this value.
const DEFAULT_SITE_URL = "https://boisehandyman.co";

// Use the parent company for mail. No visitor or map directions.
const MAILING_ACTIVE = false;
export const MAILING_LINE = MAILING_ACTIVE ? "800 W Main Street, Suite 1460" : "";

export const SITE_CONFIG = {
  name: "Boise Handyman Co",
  // NEEDS: confirm the registered legal entity name for Boise Handyman before
  // launch. Set to the brand name (no invented "LLC" suffix) until confirmed.
  /**
   * The registered legal entity. This brand is an Idaho assumed business name
   * (DBA) of P5 Home Co LLC - there is no separate "Boise Handyman Co" company.
   * `name` above stays the DBA, which is what customers know and what belongs
   * in a GBP business-name field; `legalName` is the entity that actually
   * signs contracts, holds the registration and gets verified against state
   * records, so the two are deliberately different values.
   */
  legalName: "P5 Home Co LLC",
  phone: process.env.NEXT_PUBLIC_PHONE ?? DEFAULT_PHONE,
  phoneTel: process.env.NEXT_PUBLIC_PHONE_TEL ?? DEFAULT_PHONE_TEL,
  phoneHref: businessTelHref(process.env.NEXT_PUBLIC_PHONE_TEL ?? DEFAULT_PHONE_TEL),
  // Text links use the same E.164 number as call links.
  phoneSmsHref: businessTelHref(process.env.NEXT_PUBLIC_PHONE_TEL ?? DEFAULT_PHONE_TEL).replace(/^tel:/, "sms:"),
  email: process.env.NEXT_PUBLIC_EMAIL ?? DEFAULT_EMAIL,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL,
  founderName: "Nick Perkins",
  // Service-area locality only. Correspondence is kept separate from map data.
  address: {
    city: "Boise",
    state: "ID",
    postalCode: "83702",
    cityState: "Boise, ID",
    serviceArea: SERVICE_AREA_LINE,
  },
} as const;

/**
 * One customer-facing service-area line for footers and contact surfaces.
 */
export const PUBLIC_NAP_LINE = `Serving ${SERVICE_AREA_LINE}.`;

/**
 * Answer-first entity sentence already published in LocalBusiness schema.
 * City pages may name another city; the homepage uses Boise.
 */
export function handymanServiceSentence(city = "Boise"): string {
  return `Handyman service for ${city} and the Treasure Valley, Idaho. Small repairs, installs, and home maintenance: drywall, painting, minor plumbing and electrical, carpentry, and mounting.`;
}

export function formatPhoneDisplay(tel: string = SITE_CONFIG.phoneTel): string {
  const digits = tel.replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return SITE_CONFIG.phone;
}
