import { NextResponse } from "next/server";

/**
 * Retired (owner, 29 November 2026: "Absolutely nothing can use the old
 * original estimators"). This route edited the unit costs of this site's own
 * line-item engine and previewed its ranges. Nothing prices from that engine
 * any more: rates live in the P5 cost book, published at
 * p5homeco.com/admin/pricing, and estimates are built at p5homeco.com/scopes.
 */
export const dynamic = "force-dynamic";

const RETIRED = {
  message: "This calculator has moved to the instant estimate. Rates are managed in the P5 cost book, and estimates are built at https://p5homeco.com/scopes.",
  nextStep: "https://p5homeco.com/scopes",
};

const retired = () => NextResponse.json(RETIRED, { status: 410, headers: { "cache-control": "no-store" } });

export const GET = retired;
export const PUT = retired;
export const POST = retired;
export const DELETE = retired;
