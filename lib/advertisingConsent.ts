/**
 * Advertising and optional analytics consent state.
 *
 * Policy:
 * - Optional advertising and analytics tracking defaults to DENIED until an
 *   affirmative visitor choice is recorded.
 * - Global Privacy Control (navigator.globalPrivacyControl === true) forces
 *   optional tracking to denied.
 * - Automated browsers (navigator.webdriver === true) and explicit QA sessions
 *   (sessionStorage.p5_analytics_disabled === '1') suppress all tracking.
 * - Core forms, instant estimates, call/text links, and CRM lead intake never
 *   depend on consent.
 */

export const AD_CONSENT_STORAGE_KEY = 'p5_ad_consent_v1';
export const AD_CONSENT_COOKIE = 'p5_ad_consent';
export const AD_CONSENT_EVENT = 'p5:consent';
export const AD_CONSENT_OPEN_EVENT = 'p5:open-consent';
export const ATTRIBUTION_STORAGE_KEYS = ['p5_attribution_first_v1', 'p5_attribution_latest_v1'] as const;

export type ConsentDecision = 'granted' | 'denied';
export type ConsentStatus = 'unset' | 'granted' | 'denied';

export interface AdvertisingConsentState {
  ad_storage: ConsentDecision;
  ad_user_data: ConsentDecision;
  ad_personalization: ConsentDecision;
  analytics_storage: ConsentDecision;
  status: ConsentStatus;
  gpc: boolean;
}

type ConsentWindow = Window & {
  p5Consent?: Partial<AdvertisingConsentState>;
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
};

type GpcNavigator = Navigator & {
  globalPrivacyControl?: boolean;
};

function makeState(decision: ConsentDecision, status: ConsentStatus, gpc: boolean): AdvertisingConsentState {
  return {
    ad_storage: decision,
    ad_user_data: decision,
    ad_personalization: decision,
    analytics_storage: decision,
    status,
    gpc,
  };
}

export function isGlobalPrivacyControlEnabled(nav?: Partial<GpcNavigator> | null): boolean {
  const n = nav ?? (typeof navigator !== 'undefined' ? (navigator as GpcNavigator) : undefined);
  return n?.globalPrivacyControl === true;
}

export function isTrackingSuppressed(win?: unknown, nav?: Partial<GpcNavigator> | null): boolean {
  const n = nav ?? (typeof navigator !== 'undefined' ? (navigator as GpcNavigator) : undefined);
  if (n?.webdriver === true) return true;
  const w = (win ?? (typeof window !== 'undefined' ? window : undefined)) as
    | { sessionStorage?: { getItem?: (k: string) => string | null } }
    | undefined;
  try {
    if (w?.sessionStorage?.getItem?.('p5_analytics_disabled') === '1') return true;
  } catch {
    // Unavailable storage must not crash or falsely suppress a real visitor.
  }
  return false;
}

function readPersistedDecision(win: ConsentWindow): ConsentStatus {
  try {
    const raw = win.localStorage?.getItem?.(AD_CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { status?: unknown };
      if (parsed?.status === 'granted' || parsed?.status === 'denied') return parsed.status;
    }
  } catch {
    // Fall through to cookie check.
  }
  try {
    const cookieStr = typeof win.document?.cookie === 'string' ? win.document.cookie : '';
    const match = cookieStr.match(new RegExp(`(?:^|; )${AD_CONSENT_COOKIE}=([^;]*)`));
    const value = match ? decodeURIComponent(match[1]) : '';
    if (value === 'granted' || value === 'denied') return value;
  } catch {
    // Ignore cookie read failures.
  }
  return 'unset';
}

export function readAdvertisingConsent(win?: unknown): AdvertisingConsentState {
  const w = (win ?? (typeof window !== 'undefined' ? window : undefined)) as ConsentWindow | undefined;
  const nav = (w as { navigator?: Partial<GpcNavigator> } | undefined)?.navigator;

  if (isGlobalPrivacyControlEnabled(nav)) {
    return makeState('denied', 'denied', true);
  }
  if (isTrackingSuppressed(w, nav)) {
    return makeState('denied', 'denied', false);
  }
  if (!w) {
    return makeState('denied', 'unset', false);
  }

  const runtime = w.p5Consent;
  if (runtime && typeof runtime === 'object') {
    if (
      runtime.ad_storage === 'granted' &&
      runtime.ad_user_data === 'granted' &&
      runtime.analytics_storage === 'granted'
    ) {
      return makeState('granted', 'granted', false);
    }
    if (
      runtime.ad_storage === 'denied' ||
      runtime.ad_user_data === 'denied' ||
      runtime.analytics_storage === 'denied' ||
      runtime.status === 'denied'
    ) {
      const status: ConsentStatus = runtime.status === 'unset' ? 'unset' : 'denied';
      return makeState('denied', status, false);
    }
  }

  const persisted = readPersistedDecision(w);
  if (persisted === 'granted') return makeState('granted', 'granted', false);
  if (persisted === 'denied') return makeState('denied', 'denied', false);
  return makeState('denied', 'unset', false);
}

export function hasAdvertisingConsent(win?: unknown): boolean {
  const state = readAdvertisingConsent(win);
  return (
    !state.gpc &&
    state.ad_storage === 'granted' &&
    state.ad_user_data === 'granted' &&
    state.analytics_storage === 'granted'
  );
}

export function clearStoredAttribution(win?: unknown): void {
  const w = (win ?? (typeof window !== 'undefined' ? window : undefined)) as
    | { sessionStorage?: { removeItem?: (k: string) => void } }
    | undefined;
  try {
    for (const key of ATTRIBUTION_STORAGE_KEYS) {
      w?.sessionStorage?.removeItem?.(key);
    }
  } catch {
    // Ignore storage errors.
  }
}

export function setAdvertisingConsent(choice: ConsentDecision, win?: unknown): AdvertisingConsentState {
  const w = (win ?? (typeof window !== 'undefined' ? window : undefined)) as ConsentWindow | undefined;
  const nav = (w as { navigator?: Partial<GpcNavigator> } | undefined)?.navigator;
  const gpc = isGlobalPrivacyControlEnabled(nav);
  const suppressed = isTrackingSuppressed(w, nav);
  const effective: ConsentDecision = gpc || suppressed ? 'denied' : choice;
  const next = makeState(effective, effective, gpc);

  if (!w) return next;

  w.p5Consent = next;

  try {
    w.localStorage?.setItem?.(
      AD_CONSENT_STORAGE_KEY,
      JSON.stringify({ v: 1, status: effective, updatedAt: new Date().toISOString() }),
    );
  } catch {
    // Ignore unavailable storage.
  }

  try {
    if (w.document) {
      w.document.cookie = `${AD_CONSENT_COOKIE}=${effective}; Path=/; Max-Age=15552000; SameSite=Lax`;
    }
  } catch {
    // Ignore unavailable cookies.
  }

  if (effective === 'denied') {
    clearStoredAttribution(w);
  }

  try {
    if (typeof w.gtag === 'function') {
      w.gtag('consent', 'update', {
        ad_storage: effective,
        ad_user_data: effective,
        ad_personalization: effective,
        analytics_storage: effective,
      });
    }
  } catch {
    // Ignore gtag errors.
  }

  try {
    if (typeof w.fbq === 'function') {
      w.fbq('consent', effective === 'granted' ? 'grant' : 'revoke');
    }
  } catch {
    // Ignore fbq errors.
  }

  try {
    if (typeof w.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      w.dispatchEvent(new CustomEvent<AdvertisingConsentState>(AD_CONSENT_EVENT, { detail: next }));
    }
  } catch {
    // Ignore event dispatch errors.
  }

  return next;
}

export function openConsentPreferences(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(AD_CONSENT_OPEN_EVENT));
  } catch {
    // Ignore.
  }
}

/**
 * Strip query strings and hashes before sending page URLs to ad endpoints so
 * customer info, tokens, or form params in URLs never leave the browser.
 */
export function sanitizeEventSourceUrl(rawUrl: unknown): string | undefined {
  if (typeof rawUrl !== 'string' || !rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    if (!/^https?:$/.test(parsed.protocol)) return undefined;
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return undefined;
  }
}

/**
 * Inline beforeInteractive bootstrap script that establishes default-denied
 * consent state and Google Consent Mode v2 defaults before any vendor script
 * can execute.
 */
export function advertisingConsentBootstrapScript(): string {
  return `(function(){
  var gpc = typeof navigator !== 'undefined' && navigator.globalPrivacyControl === true;
  var webdriver = typeof navigator !== 'undefined' && navigator.webdriver === true;
  var qaOff = false;
  try { qaOff = sessionStorage.getItem('p5_analytics_disabled') === '1'; } catch (e) {}
  var stored = 'unset';
  try {
    var raw = localStorage.getItem('${AD_CONSENT_STORAGE_KEY}');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && (parsed.status === 'granted' || parsed.status === 'denied')) stored = parsed.status;
    }
  } catch (e) {}
  if (stored === 'unset') {
    try {
      var m = document.cookie.match(/(?:^|; )${AD_CONSENT_COOKIE}=([^;]*)/);
      var cv = m ? decodeURIComponent(m[1]) : '';
      if (cv === 'granted' || cv === 'denied') stored = cv;
    } catch (e) {}
  }
  var granted = !gpc && !webdriver && !qaOff && stored === 'granted';
  var decision = granted ? 'granted' : 'denied';
  var status = gpc || webdriver || qaOff ? 'denied' : stored;
  window.p5Consent = {
    ad_storage: decision,
    ad_user_data: decision,
    ad_personalization: decision,
    analytics_storage: decision,
    status: status,
    gpc: gpc
  };
  if (!granted) {
    try {
      sessionStorage.removeItem('p5_attribution_first_v1');
      sessionStorage.removeItem('p5_attribution_latest_v1');
    } catch (e) {}
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    ad_storage: decision,
    ad_user_data: decision,
    ad_personalization: decision,
    analytics_storage: decision
  });
})();`;
}
