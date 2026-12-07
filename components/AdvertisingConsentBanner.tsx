"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AD_CONSENT_EVENT,
  AD_CONSENT_OPEN_EVENT,
  readAdvertisingConsent,
  setAdvertisingConsent,
  type AdvertisingConsentState,
} from "@/lib/advertisingConsent";

function isInternalPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return pathname.startsWith("/admin") || pathname.startsWith("/subcontractor");
}

/**
 * Accessible advertising and optional analytics consent banner + preferences dialog.
 *
 * - Optional tracking defaults to denied until an affirmative choice.
 * - Non-blocking bottom banner on first visit (hidden when GPC is active, since
 *   GPC already turns optional tracking off).
 * - Persistent preferences dialog reachable anytime from the footer "Privacy
 *   choices" button so visitors can review, grant, or withdraw consent.
 */
export function AdvertisingConsentBanner() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [consent, setConsent] = useState<AdvertisingConsentState | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
    setConsent(readAdvertisingConsent(window));

    const onConsent = () => setConsent(readAdvertisingConsent(window));
    const onOpen = () => {
      setConsent(readAdvertisingConsent(window));
      setDialogOpen(true);
    };

    window.addEventListener(AD_CONSENT_EVENT, onConsent);
    window.addEventListener(AD_CONSENT_OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener(AD_CONSENT_EVENT, onConsent);
      window.removeEventListener(AD_CONSENT_OPEN_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!dialogOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialogOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialogOpen]);

  if (!mounted || !consent || isInternalPath(pathname)) return null;

  const choose = (decision: "granted" | "denied") => {
    const next = setAdvertisingConsent(decision, window);
    setConsent(next);
    setDialogOpen(false);
  };

  const showBanner = !dialogOpen && consent.status === "unset" && !consent.gpc;

  const statusLabel = consent.gpc
    ? "Off (Global Privacy Control detected)"
    : consent.status === "granted"
      ? "On (you allowed optional tracking)"
      : consent.status === "denied"
        ? "Off (you declined optional tracking)"
        : "Off (default until you choose)";

  return (
    <>
      {showBanner ? (
        <aside
          role="region"
          aria-label="Advertising and analytics preferences"
          data-testid="consent-banner"
          className="fixed bottom-20 left-4 right-4 z-40 rounded-lg border border-border bg-card p-4 text-sm text-foreground shadow-xl sm:left-6 sm:right-auto sm:max-w-md md:bottom-6"
        >
          <p className="font-medium text-foreground">Optional analytics and ad measurement</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Forms, instant estimates, and calls work the same either way. Optional Google, Meta, and Clarity
            measurement stays off unless you allow it.{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-foreground">
              Privacy policy
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => choose("denied")}
              data-testid="button-consent-decline"
              className="rounded-md border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => choose("granted")}
              data-testid="button-consent-allow"
              className="rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Allow
            </button>
          </div>
        </aside>
      ) : null}

      {dialogOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDialogOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="consent-dialog-title"
            data-testid="consent-dialog"
            className="w-full max-w-md rounded-lg border border-border bg-card p-5 text-foreground shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="consent-dialog-title" className="text-base font-semibold text-foreground">
                Privacy and ad measurement choices
              </h2>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setDialogOpen(false)}
                aria-label="Close privacy choices"
                data-testid="button-consent-close"
                className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Close
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Requesting a quote, using the instant estimator, and calling or texting us always work regardless of this
              setting. We never send your name, email, phone number, or project notes to Google or Meta.
            </p>

            <p className="mt-3 rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground" data-testid="consent-status-text">
              <span className="text-muted-foreground">Current setting: </span>
              <span className="font-medium">{statusLabel}</span>
            </p>

            {consent.gpc ? (
              <p className="mt-2 text-xs text-muted-foreground" data-testid="consent-gpc-notice">
                Your browser is sending a Global Privacy Control (GPC) signal, so optional advertising and analytics
                tracking stays off automatically.
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => choose("denied")}
                data-testid="button-consent-dialog-decline"
                className="rounded-md border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Keep optional tracking off
              </button>
              <button
                type="button"
                disabled={consent.gpc}
                onClick={() => choose("granted")}
                data-testid="button-consent-dialog-allow"
                className="rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Allow optional tracking
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
