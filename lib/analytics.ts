/**
 * Thin, safe wrapper over gtag and Meta Pixel/CAPI for conversion events.
 * Every optional event requires affirmative advertising consent (default
 * denied), respects Global Privacy Control, and respects webdriver and QA
 * suppression. Never pass PII here.
 */
import {
  googleAdsLeadParams,
  trackGoogleAdsLeadConversion,
  type GoogleAdsLeadParams,
  type LeadContext,
} from "./googleAdsConversion";
import { hasAdvertisingConsent, sanitizeEventSourceUrl } from "./advertisingConsent";

type GtagParams = Record<string, string | number | boolean | undefined>;

const sentMetaKeys = new Set<string>();

export function trackEvent(name: string, params: GtagParams = {}): void {
  if (typeof window === 'undefined') return;
  if (!hasAdvertisingConsent(window)) return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== 'function') return;
  gtag('event', name, params);
}

/** Google Ads conversion: only call after the API confirms a new durable lead. */
export function trackAcceptedLeadConversion(context: LeadContext = {}, dedupeKey?: string): boolean {
  if (typeof window === "undefined") return false;
  if (!hasAdvertisingConsent(window)) return false;
  if (dedupeKey) {
    return trackGoogleAdsLeadConversion(context, dedupeKey);
  }
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return false;
  gtag("event", "conversion", googleAdsConversionPayload(context));
  return true;
}

/** Kept pure so the conversion contract can be tested without a browser. */
export function googleAdsConversionPayload(context: LeadContext = {}): GoogleAdsLeadParams {
  // Per-lead value for ROAS reporting (lib/googleAdsConversion.ts); no PII.
  return googleAdsLeadParams(context);
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/**
 * Fires a Meta (Facebook) standard event through BOTH the browser Pixel and the
 * server-side Conversions API, sharing one eventID so Meta deduplicates them
 * (counts the conversion once, but keeps the signal that ad blockers / ITP would
 * otherwise strip from the browser). Both paths require affirmative consent,
 * honor GPC and QA suppression, and are best-effort no-ops when unavailable.
 *
 * Pass a standard event name (e.g. 'Lead'). Custom data is a project category
 * only. Names, emails, phones, and typed form fields are not sent to the pixel
 * or the Conversions API.
 */
export function trackMetaEvent(name: string, params: GtagParams = {}, dedupeKey?: string): boolean {
  if (typeof window === 'undefined') return false;
  if (!hasAdvertisingConsent(window)) return false;

  const storageKey = dedupeKey ? `meta_event:${name}:${dedupeKey}` : undefined;
  if (storageKey) {
    if (sentMetaKeys.has(storageKey)) return false;
    try {
      if (window.sessionStorage.getItem(storageKey) === 'sent') return false;
    } catch {
      // Storage unavailable; in-memory guard still applies.
    }
    sentMetaKeys.add(storageKey);
    try {
      window.sessionStorage.setItem(storageKey, 'sent');
    } catch {
      // Ignore.
    }
  }

  const eventId =
    dedupeKey ||
    (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${name}-${Date.now()}-${Math.random().toString(36).slice(2)}`);

  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  if (typeof fbq === 'function') {
    fbq('track', name, params, { eventID: eventId });
  }

  // Server-side copy, deduped via eventId. Fire-and-forget; never block or throw.
  try {
    const cleanUrl = sanitizeEventSourceUrl(window.location.href);
    fetch('/api/meta-capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        eventName: name,
        eventId,
        eventSourceUrl: cleanUrl,
        actionSource: 'website',
        consent: 'granted',
        customData: params,
        fbp: readCookie('_fbp'),
        fbc: readCookie('_fbc'),
      }),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
  return true;
}
