import { PricingUnavailableError } from "@/lib/p5/pricingContext";
import { withSitePricing } from "@/lib/p5/pricingReleaseClient";
import { releasedHandymanHour, releasedVisitMinimum } from "@/lib/p5/netPricingPolicy";

/**
 * The handyman hour and the visit minimum, read from the published release.
 * The compiled book is not a price we show. A missing or unverified release
 * is held for the team.
 */
export async function ReleasedLaborSentence() {
  let rates: { hour: number; visit: number } | null = null;
  try {
    rates = await withSitePricing((release) => {
      const live = release.source === "fetched" || release.source === "published";
      const charges = release.snapshot.rules.fixedCharges;
      const hour = charges?.["01-01-01"];
      const visit = charges?.["01-01-07"];
      if (!live || typeof hour !== "number" || typeof visit !== "number") return null;
      if (releasedHandymanHour() !== hour || releasedVisitMinimum() !== visit) return null;
      return { hour, visit };
    });
  } catch (error) {
    if (!(error instanceof PricingUnavailableError)) throw error;
  }
  if (!rates) {
    console.error("[pricing-release] labor sentence held. Call for pricing.");
    return (
      <>
        Call for pricing. Tasks done on the same visit share one minimum, and there is no trip fee in Ada and Canyon County. Materials are listed separately on the written price
      </>
    );
  }
  return (
    <>
      Handyman labor is ${rates.hour} per hour, with a ${rates.visit} minimum per visit. Tasks done on the same visit share one minimum, and there is no trip fee in Ada and Canyon County. Materials are listed separately on the written price
    </>
  );
}
