import { NextResponse } from "next/server";

/**
 * Retired (owner, 29 November 2026: "Absolutely nothing can use the old
 * original estimators"). This route served unit costs to the on-screen
 * planning range, which ran this site's own engine. That range is gone: a
 * preliminary price range comes from the instant estimate.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    { message: "This calculator has moved to the instant estimate.", nextStep: "/instant-estimate" },
    { status: 410, headers: { "cache-control": "no-store" } },
  );
}

export { GET as POST, GET as PUT, GET as PATCH, GET as DELETE };
