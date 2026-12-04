import { NextResponse } from "next/server";

/**
 * Retired. This site prices nothing of its own: a preliminary price range
 * comes from the instant estimate.
 */
export async function POST() {
  return NextResponse.json(
    {
      message:
        "This calculator has moved to the instant estimate.",
    },
    { status: 410 }
  );
}
