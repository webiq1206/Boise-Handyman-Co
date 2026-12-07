import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { handymanServerDataset } from '@/lib/metaDataset';
import { AD_CONSENT_COOKIE, sanitizeEventSourceUrl } from '@/lib/advertisingConsent';

/**
 * Meta Conversions API (server-side) endpoint.
 *
 * The browser Pixel (components/MetaPixel.tsx) fires each event with an
 * eventID; lib/analytics.ts posts the SAME eventID here, and this route sends
 * the event server-to-server to Meta's Graph API. Meta deduplicates the two by
 * (event_name + event_id), so a single conversion is counted once while the
 * server copy recovers the signal that ad blockers / ITP strip from the browser.
 *
 * Server-side enforcement:
 * - Honors Sec-GPC: 1 (Global Privacy Control).
 * - Requires affirmative consent (body.consent === 'granted', and cookie must
 *   not be 'denied'). Default is denied.
 * - Honors test suppression (x-p5-analytics-disabled: 1 or body.testSuppressed).
 * - Deduplicates repeated (eventName + eventId) deliveries in memory.
 * - Strips URL query params/hashes and never logs customer payloads or tokens.
 * - No-ops silently unless META_CAPI_ACCESS_TOKEN + a dataset id are configured.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GRAPH_VERSION = 'v21.0';
const DEDUPE_TTL_MS = 10 * 60 * 1000;
const DEDUPE_MAX_ENTRIES = 500;
const recentEventIds = new Map<string, number>();

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');

/** Meta requires PII normalized (trim/lowercase) then SHA-256 hashed. */
function hashEmail(email?: unknown): string | undefined {
  if (typeof email !== 'string') return undefined;
  const e = email.trim().toLowerCase();
  return e ? sha256(e) : undefined;
}
function hashPhone(phone?: unknown): string | undefined {
  if (typeof phone !== 'string') return undefined;
  const p = phone.replace(/\D/g, '');
  return p ? sha256(p) : undefined;
}

function readConsentCookie(cookieHeader: string | null): string | undefined {
  if (!cookieHeader) return undefined;
  const match = cookieHeader.match(new RegExp(`(?:^|; )${AD_CONSENT_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

function claimEventKey(key: string): boolean {
  const now = Date.now();
  const prev = recentEventIds.get(key);
  if (prev && now - prev < DEDUPE_TTL_MS) return false;
  if (recentEventIds.size >= DEDUPE_MAX_ENTRIES) {
    for (const [k, ts] of recentEventIds) {
      if (now - ts >= DEDUPE_TTL_MS) recentEventIds.delete(k);
    }
    if (recentEventIds.size >= DEDUPE_MAX_ENTRIES) {
      const oldest = recentEventIds.keys().next().value;
      if (oldest) recentEventIds.delete(oldest);
    }
  }
  recentEventIds.set(key, now);
  return true;
}

export async function POST(req: Request) {
  if (req.headers.get('sec-gpc') === '1') {
    return NextResponse.json({ ok: true, skipped: 'gpc' });
  }
  if (req.headers.get('x-p5-analytics-disabled') === '1') {
    return NextResponse.json({ ok: true, skipped: 'test-suppressed' });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad-json' }, { status: 400 });
  }

  if (body.testSuppressed === true) {
    return NextResponse.json({ ok: true, skipped: 'test-suppressed' });
  }

  const cookieConsent = readConsentCookie(req.headers.get('cookie'));
  if (cookieConsent === 'denied' || body.consent !== 'granted') {
    return NextResponse.json({ ok: true, skipped: 'consent-denied' });
  }

  const eventName = typeof body.eventName === 'string' ? body.eventName : '';
  if (!eventName) return NextResponse.json({ ok: false, error: 'missing-event' }, { status: 400 });

  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const datasetId = handymanServerDataset(process.env.META_DATASET_ID, process.env.NEXT_PUBLIC_META_PIXEL_ID);
  if (!token || !datasetId) {
    return NextResponse.json({ ok: true, skipped: 'capi-not-configured' });
  }

  const eventId = typeof body.eventId === 'string' && body.eventId ? body.eventId.slice(0, 128) : undefined;
  if (eventId && !claimEventKey(`${eventName}:${eventId}`)) {
    return NextResponse.json({ ok: true, skipped: 'duplicate' });
  }

  const userDataIn = (body.userData ?? {}) as { email?: unknown; phone?: unknown };
  const ipRaw = req.headers.get('x-forwarded-for') || '';
  const clientIp = ipRaw.split(',')[0].trim() || undefined;
  const clientUa = req.headers.get('user-agent') || undefined;

  const user_data: Record<string, unknown> = {};
  const em = hashEmail(userDataIn.email);
  const ph = hashPhone(userDataIn.phone);
  if (em) user_data.em = [em];
  if (ph) user_data.ph = [ph];
  if (clientIp) user_data.client_ip_address = clientIp;
  if (clientUa) user_data.client_user_agent = clientUa;
  if (typeof body.fbp === 'string' && body.fbp) user_data.fbp = body.fbp;
  if (typeof body.fbc === 'string' && body.fbc) user_data.fbc = body.fbc;

  const event: Record<string, unknown> = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    action_source: typeof body.actionSource === 'string' ? body.actionSource : 'website',
    user_data,
  };
  if (eventId) event.event_id = eventId;
  const cleanSourceUrl = sanitizeEventSourceUrl(body.eventSourceUrl);
  if (cleanSourceUrl) event.event_source_url = cleanSourceUrl;
  if (body.customData && typeof body.customData === 'object') event.custom_data = body.customData;

  const payload: Record<string, unknown> = { data: [event] };
  if (process.env.META_CAPI_TEST_EVENT_CODE) payload.test_event_code = process.env.META_CAPI_TEST_EVENT_CODE;

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${datasetId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    );
    if (!res.ok) {
      // Log status only; never log customer fields, response payloads, or tokens.
      console.error('[meta-capi]', res.status);
      return NextResponse.json({ ok: false }, { status: 200 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error('[meta-capi] fetch failed');
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
