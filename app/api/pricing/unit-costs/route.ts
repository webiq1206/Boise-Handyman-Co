import { NextResponse } from "next/server";

/**
 * Retired. Local estimators are retired. This route served unit costs to the
 * on-screen planning range, which ran this site's own engine. That range is
 * gone. The framed form at /instant-estimate is intake only and shows no price.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    { message: "This calculator has moved to the instant estimate.", nextStep: "/instant-estimate" },
    { status: 410, headers: { "cache-control": "no-store" } },
  );
}
