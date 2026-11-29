import { NextResponse } from "next/server";

/**
 * Retired (owner, 29 November 2026: "Absolutely nothing can use the old
 * original estimators"). This report compared the planning range this site's
 * own engine gave a visitor with what the job contracted for. The site no
 * longer gives such a range, so there is nothing new to compare; estimates
 * and what became of them are in QuickBooks and at p5homeco.com/scopes.
 */
export const dynamic = "force-dynamic";

const retired = () =>
  NextResponse.json(
    { message: "This calculator has moved to the instant estimate. Estimates are tracked at https://p5homeco.com/scopes.", nextStep: "https://p5homeco.com/scopes" },
    { status: 410, headers: { "cache-control": "no-store" } },
  );

export const GET = retired;
export const POST = retired;
export const PATCH = retired;
