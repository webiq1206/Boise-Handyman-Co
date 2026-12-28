/** One editorial suggestion for a specific article or local planning question.
 * Keys and destinations are public site paths. Unlisted pages render no extra text. */
type Reading = { before: string; label: string; href: string; after: string };

export const projectReading: Readonly<Partial<Record<string, Reading>>> = {
  "/guides/first-time-homeowner-repair-handbook": {
    before: "For a hole left by a shelf or wall mount, send a close photo and a wider view of the wall. A ",
    label: "drywall repair estimate", href: "/services/drywall-repair",
    after: " should make clear where texture work ends and painting begins.",
  },
  "/blog/how-to-compare-handyman-quotes": {
    before: "For ",
    label: "drywall repairs", href: "/services/drywall-repair",
    after: ", ask whether each bid ends with a sanded patch, matching texture, primer or the final coat of paint. Those are four different stopping points.",
  },
  "/blog/how-to-patch-drywall": {
    before: "Once the patch is ready for paint, compare ",
    label: "paint touch-ups", href: "/services/painting-touch-ups",
    after: " with repainting the wall from corner to corner. Side light makes a change in sheen easier to spot.",
  },
  "/blog/how-to-budget-home-repairs-boise": {
    before: "Budgeting for ",
    label: "drywall repair", href: "/services/drywall-repair",
    after: "? Count the holes, note which ones are overhead and photograph the texture. That gives the person pricing the work more than a single wall measurement.",
  },
  "/blog/what-to-expect-first-handyman-visit": {
    before: "Group your list by room, then check the ",
    label: "types of repairs we handle", href: "/services",
    after: ". Flag any item that needs a separate trade before scheduling.",
  },
  "/blog/handyman-vs-contractor": {
    before: "If you’re fixing several small items, compare your list with our ",
    label: "handyman services", href: "/services",
    after: " before pricing each task as a separate project.",
  },
  "/blog/questions-to-ask-a-handyman": {
    before: "For a ",
    label: "wall or ceiling patch", href: "/services/drywall-repair",
    after: ", ask how the surrounding texture will be matched and whether the quoted work includes paint.",
  },
  "/blog/who-supplies-materials-handyman-jobs": {
    before: "For ",
    label: "paint touch-ups", href: "/services/painting-touch-ups",
    after: ", photograph the label on the original paint can. Color, product line and sheen all help identify what you have.",
  },
  "/blog/new-home-punch-list-handyman": {
    before: "Separate scuffs from dents and cracks. A ",
    label: "paint touch-up", href: "/services/painting-touch-ups",
    after: " may cover a mark, but a dent needs surface repair first.",
  },
  "/blog/what-small-home-repairs-cost-boise": {
    before: "For a ",
    label: "TV mounting estimate", href: "/services/mounting-assembly",
    after: ", note the wall material, screen size and bracket model. Include a photo showing the outlet and the surrounding wall.",
  },
};
