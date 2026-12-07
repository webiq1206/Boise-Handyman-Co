"use client";

import { openConsentPreferences } from "@/lib/advertisingConsent";

export function PrivacyChoicesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openConsentPreferences}
      data-testid="button-privacy-choices"
      className={
        className ??
        "underline underline-offset-2 text-inherit hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer bg-transparent border-0 p-0 text-left"
      }
    >
      Privacy choices
    </button>
  );
}
