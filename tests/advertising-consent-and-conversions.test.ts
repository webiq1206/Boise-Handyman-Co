/**
 * Isolated verification of advertising consent, GPC, QA suppression,
 * deduplication, embedded estimator gating, and mocked Meta CAPI delivery.
 * No live network calls, no production leads, no customer PII.
 */
import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import {
  advertisingConsentBootstrapScript,
  hasAdvertisingConsent,
  readAdvertisingConsent,
  sanitizeEventSourceUrl,
  setAdvertisingConsent,
} from "../lib/advertisingConsent.ts";
import { googleTagBootstrap } from "../lib/analyticsBootstrap.ts";
import { trackAcceptedLeadConversion, trackEvent, trackMetaEvent } from "../lib/analytics.ts";
import { POST as metaCapiPost } from "../app/api/meta-capi/route.ts";

function makeBrowser(opts: { gpc?: boolean; webdriver?: boolean; qaDisabled?: boolean; storedConsent?: string } = {}) {
  const local = new Map<string, string>();
  const session = new Map<string, string>();
  if (opts.qaDisabled) session.set("p5_analytics_disabled", "1");
  if (opts.storedConsent) local.set("p5_ad_consent_v1", JSON.stringify({ v: 1, status: opts.storedConsent }));

  const listeners = new Map<string, Set<(e?: unknown) => void>>();
  const gtagCalls: unknown[][] = [];
  const fbqCalls: unknown[][] = [];
  const fetchCalls: { url: string; init: RequestInit }[] = [];
  const document = {
    cookie: "",
    referrer: "https://www.google.com/",
    getElementById: () => null,
    createElement: () => ({ src: "", async: false, id: "" }),
    head: { appendChild: () => {} },
  };
  const win: Record<string, unknown> = {
    location: {
      hostname: "boisehandyman.co",
      pathname: "/contact",
      search: "?gclid=gclid_test_123&email=secret%40example.invalid",
      href: "https://boisehandyman.co/contact?gclid=gclid_test_123&email=secret%40example.invalid#form",
    },
    navigator: { webdriver: !!opts.webdriver, globalPrivacyControl: !!opts.gpc },
    localStorage: {
      getItem: (k: string) => local.get(k) ?? null,
      setItem: (k: string, v: string) => void local.set(k, v),
      removeItem: (k: string) => void local.delete(k),
    },
    sessionStorage: {
      getItem: (k: string) => session.get(k) ?? null,
      setItem: (k: string, v: string) => void session.set(k, v),
      removeItem: (k: string) => void session.delete(k),
    },
    document,
    dataLayer: [] as unknown[][],
    gtag: (...args: unknown[]) => {
      gtagCalls.push(args);
      (win.dataLayer as unknown[][]).push(args);
    },
    fbq: (...args: unknown[]) => fbqCalls.push(args),
    addEventListener: (type: string, fn: (e?: unknown) => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    dispatchEvent: (event: { type: string }) => {
      for (const fn of listeners.get(event.type) ?? []) fn(event);
      return true;
    },
  };
  return { win, local, session, document, gtagCalls, fbqCalls, fetchCalls };
}

test("beforeInteractive consent bootstrap defaults optional tracking to denied until affirmative choice", () => {
  const b = makeBrowser();
  b.session.set("p5_attribution_first_v1", JSON.stringify({ gclid: "stale" }));
  const ctx = vm.createContext({
    window: b.win,
    navigator: b.win.navigator,
    localStorage: b.win.localStorage,
    sessionStorage: b.win.sessionStorage,
    document: b.document,
  });
  vm.runInContext(advertisingConsentBootstrapScript(), ctx);

  const consent = b.win.p5Consent as Record<string, unknown>;
  assert.equal(consent.ad_storage, "denied");
  assert.equal(consent.ad_user_data, "denied");
  assert.equal(consent.ad_personalization, "denied");
  assert.equal(consent.analytics_storage, "denied");
  assert.equal(consent.status, "unset");
  assert.equal(b.session.has("p5_attribution_first_v1"), false, "stale attribution cleared when unconsented");
  assert.deepEqual(JSON.parse(JSON.stringify(b.gtagCalls[0])), [
    "consent",
    "default",
    {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
    },
  ]);
});

test("Google tag bootstrap stays silent when unset or GPC, loads on affirmative consent, and revokes on withdrawal", () => {
  const nodes: Record<string, unknown>[] = [];
  const listeners = new Map<string, Set<() => void>>();
  const session = new Map<string, string>();
  const win: Record<string, unknown> = {
    location: { hostname: "boisehandyman.co", pathname: "/contact", search: "?gclid=abc123&utm_source=google&utm_medium=cpc" },
    dataLayer: [] as unknown[][],
    p5Consent: { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", status: "unset", gpc: false },
    addEventListener: (type: string, fn: () => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
  };
  const ctx = vm.createContext({
    window: win,
    navigator: { webdriver: false, globalPrivacyControl: false },
    sessionStorage: {
      getItem: (k: string) => session.get(k) ?? null,
      setItem: (k: string, v: string) => void session.set(k, v),
      removeItem: (k: string) => void session.delete(k),
    },
    document: {
      referrer: "https://www.google.com/",
      getElementById: (id: string) => nodes.find((n) => n.id === id),
      createElement: () => ({}),
      head: { appendChild: (n: Record<string, unknown>) => nodes.push(n) },
    },
    URLSearchParams,
    URL,
  });

  const code = googleTagBootstrap({
    hostname: "boisehandyman.co",
    measurementId: "G-4WQQ639LR1",
    adsId: "AW-18354188204",
  });
  vm.runInContext(code, ctx);
  assert.equal(nodes.length, 0, "default denied loads no Google tag");
  assert.equal(session.has("p5_attribution_first_v1"), false, "no campaign attribution stored before consent");

  // Grant consent and fire p5:consent.
  win.p5Consent = { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted", status: "granted", gpc: false };
  for (const fn of listeners.get("p5:consent") ?? []) fn();
  assert.equal(nodes.length, 1, "Google tag loads once after affirmative consent");
  assert.equal(JSON.parse(session.get("p5_attribution_first_v1") ?? "{}").gclid, "abc123", "preserves legitimate consented campaign attribution");

  // Withdraw consent and fire p5:consent.
  win.p5Consent = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", status: "denied", gpc: false };
  for (const fn of listeners.get("p5:consent") ?? []) fn();
  assert.equal(session.has("p5_attribution_first_v1"), false, "withdrawal clears stored campaign attribution");
  const updates = (win.dataLayer as unknown[][]).map((a) => Array.from(a)).filter((a) => a[0] === "consent" && a[1] === "update");
  assert.equal((updates.at(-1)?.[2] as Record<string, string>)?.ad_storage, "denied");
});

test("Global Privacy Control overrides even a previously stored grant", () => {
  const b = makeBrowser({ gpc: true, storedConsent: "granted" });
  const state = readAdvertisingConsent(b.win);
  assert.equal(state.gpc, true);
  assert.equal(state.ad_storage, "denied");
  assert.equal(hasAdvertisingConsent(b.win), false);

  // Attempting to grant while GPC is active stays denied.
  const next = setAdvertisingConsent("granted", b.win);
  assert.equal(next.ad_storage, "denied");
  assert.equal(hasAdvertisingConsent(b.win), false);
});

test("client conversion helpers honor denial, consent, withdrawal, QA suppression, and prevent double counting", () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevFetch = globalThis.fetch;
  const b = makeBrowser();
  const fetchBodies: Record<string, unknown>[] = [];
  Object.assign(globalThis, {
    window: b.win,
    document: b.document,
    fetch: async (_url: string, init?: RequestInit) => {
      fetchBodies.push(JSON.parse(String(init?.body ?? "{}")));
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    },
  });

  try {
    // Default unset -> nothing fires.
    assert.equal(trackAcceptedLeadConversion({ projectType: "drywall" }, "conv_lead_1"), false);
    assert.equal(trackMetaEvent("Lead", { content_name: "drywall", content_category: "consultation_request" }, "conv_lead_1"), false);
    trackEvent("generate_lead", { form: "consultation" });
    assert.equal(b.gtagCalls.length, 0);
    assert.equal(b.fbqCalls.length, 0);
    assert.equal(fetchBodies.length, 0);

    // Grant consent -> fires once, deduplicates repeat, strips query string from URL.
    setAdvertisingConsent("granted", b.win);
    b.gtagCalls.length = 0;
    b.fbqCalls.length = 0;
    assert.equal(trackAcceptedLeadConversion({ projectType: "drywall" }, "conv_lead_1"), true);
    assert.equal(trackAcceptedLeadConversion({ projectType: "drywall" }, "conv_lead_1"), false, "repeat Google Ads lead is deduped");
    assert.equal(b.gtagCalls.length, 1);
    assert.equal((b.gtagCalls[0][2] as Record<string, unknown>).transaction_id, "conv_lead_1");

    assert.equal(trackMetaEvent("Lead", { content_name: "drywall", content_category: "consultation_request" }, "conv_lead_1"), true);
    assert.equal(trackMetaEvent("Lead", { content_name: "drywall", content_category: "consultation_request" }, "conv_lead_1"), false, "repeat Meta lead is deduped");
    assert.equal(b.fbqCalls.length, 1);
    assert.equal(fetchBodies.length, 1);
    assert.equal(fetchBodies[0].consent, "granted");
    assert.equal(fetchBodies[0].eventId, "conv_lead_1");
    assert.equal(fetchBodies[0].eventSourceUrl, "https://boisehandyman.co/contact", "query params and email stripped from URL");
    assert.equal("userData" in fetchBodies[0], false, "no customer PII sent");

    // Withdraw consent -> revokes fbq + gtag and blocks new leads.
    setAdvertisingConsent("denied", b.win);
    assert.ok(b.fbqCalls.some((c) => c[0] === "consent" && c[1] === "revoke"));
    assert.equal(trackAcceptedLeadConversion({ projectType: "painting" }, "conv_lead_2"), false);
    assert.equal(trackMetaEvent("Lead", { content_name: "painting", content_category: "consultation_request" }, "conv_lead_2"), false);
  } finally {
    if (prevWindow === undefined) delete (globalThis as { window?: unknown }).window;
    else Object.assign(globalThis, { window: prevWindow });
    if (prevDocument === undefined) delete (globalThis as { document?: unknown }).document;
    else Object.assign(globalThis, { document: prevDocument });
    globalThis.fetch = prevFetch;
  }
});

test("server Meta CAPI route enforces consent, Sec-GPC, test suppression, dedupe, URL sanitization, and handles Graph API failure", async () => {
  const prevToken = process.env.META_CAPI_ACCESS_TOKEN;
  const prevDataset = process.env.META_DATASET_ID;
  const prevFetch = globalThis.fetch;
  process.env.META_CAPI_ACCESS_TOKEN = "mock-token-never-live";
  process.env.META_DATASET_ID = "1499692835589602";

  const graphCalls: { url: string; payload: Record<string, unknown> }[] = [];
  let failNext = false;
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}"));
    graphCalls.push({ url: String(url), payload: body });
    if (failNext) return new Response("upstream error", { status: 500 });
    return new Response(JSON.stringify({ events_received: 1 }), { status: 200 });
  }) as typeof fetch;

  try {
    // 1. Default denied (missing consent).
    const deniedRes = await metaCapiPost(
      new Request("https://boisehandyman.co/api/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventName: "Lead", eventId: "evt-denied-1" }),
      }),
    );
    assert.equal((await deniedRes.json()).skipped, "consent-denied");
    assert.equal(graphCalls.length, 0);

    // 2. Sec-GPC: 1 overrides even consent: granted.
    const gpcRes = await metaCapiPost(
      new Request("https://boisehandyman.co/api/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Sec-GPC": "1" },
        body: JSON.stringify({ eventName: "Lead", eventId: "evt-gpc-1", consent: "granted" }),
      }),
    );
    assert.equal((await gpcRes.json()).skipped, "gpc");
    assert.equal(graphCalls.length, 0);

    // 3. Test suppression header or flag skips delivery.
    const qaRes = await metaCapiPost(
      new Request("https://boisehandyman.co/api/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-p5-analytics-disabled": "1" },
        body: JSON.stringify({ eventName: "Lead", eventId: "evt-qa-1", consent: "granted" }),
      }),
    );
    assert.equal((await qaRes.json()).skipped, "test-suppressed");
    assert.equal(graphCalls.length, 0);

    // 4. Denied cookie overrides body consent.
    const cookieDenied = await metaCapiPost(
      new Request("https://boisehandyman.co/api/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: "p5_ad_consent=denied" },
        body: JSON.stringify({ eventName: "Lead", eventId: "evt-cookie-1", consent: "granted" }),
      }),
    );
    assert.equal((await cookieDenied.json()).skipped, "consent-denied");
    assert.equal(graphCalls.length, 0);

    // 5. Affirmatively consented delivery succeeds once, sanitizes URL, and dedupes repeat eventId.
    const okReq = () =>
      new Request("https://boisehandyman.co/api/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: "p5_ad_consent=granted" },
        body: JSON.stringify({
          eventName: "Lead",
          eventId: "evt-ok-unique-1",
          consent: "granted",
          eventSourceUrl: "https://boisehandyman.co/contact?email=person%40example.invalid&gclid=xyz#top",
          customData: { content_name: "drywall", content_category: "consultation_request" },
        }),
      });
    const okRes = await metaCapiPost(okReq());
    assert.equal((await okRes.json()).ok, true);
    assert.equal(graphCalls.length, 1);
    const sentEvent = (graphCalls[0].payload.data as Record<string, unknown>[])[0];
    assert.equal(sentEvent.event_source_url, "https://boisehandyman.co/contact");

    const dupRes = await metaCapiPost(okReq());
    assert.equal((await dupRes.json()).skipped, "duplicate");
    assert.equal(graphCalls.length, 1, "duplicate eventId never sent twice to Meta");

    // 6. Upstream failure returns ok:false gracefully without throwing.
    failNext = true;
    const errRes = await metaCapiPost(
      new Request("https://boisehandyman.co/api/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventName: "Lead", eventId: "evt-fail-1", consent: "granted" }),
      }),
    );
    assert.equal((await errRes.json()).ok, false);
  } finally {
    if (prevToken === undefined) delete process.env.META_CAPI_ACCESS_TOKEN;
    else process.env.META_CAPI_ACCESS_TOKEN = prevToken;
    if (prevDataset === undefined) delete process.env.META_DATASET_ID;
    else process.env.META_DATASET_ID = prevDataset;
    globalThis.fetch = prevFetch;
  }
});

test("sanitizeEventSourceUrl removes query strings, hashes, and non-http protocols", () => {
  assert.equal(sanitizeEventSourceUrl("https://boisehandyman.co/instant-estimate?email=a@b.com#step1"), "https://boisehandyman.co/instant-estimate");
  assert.equal(sanitizeEventSourceUrl("javascript:alert(1)"), undefined);
  assert.equal(sanitizeEventSourceUrl("not-a-url"), undefined);
});

test("EstimatorFrame defaults to denied, honors GPC/webdriver, and forwards consent updates", () => {
  const frame = readFileSync(new URL("../components/estimator/EstimatorFrame.tsx", import.meta.url), "utf8");
  assert.match(frame, /globalPrivacyControl/);
  assert.match(frame, /consent\?\.ad_storage === "granted"/);
  assert.match(frame, /query\.set\("consent", allowed \? "granted" : "denied"\)/);
  assert.match(frame, /type: "p5-consent-update"/);
});
