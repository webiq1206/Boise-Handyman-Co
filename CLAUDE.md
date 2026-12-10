# Claude Code Project Instructions

## Instant estimator (`/instant-estimate`)

Owner decision, 13 November 2026: the P5 family's central estimator is the
primary pricing call to action on this site.

* There is ONE estimator. It runs on p5homeco.com and is framed here at
  `/instant-estimate` (`app/instant-estimate/page.tsx`) with brand id
  `handyman`. Never copy estimator logic, pricing, questions or QuickBooks code
  into this repository.
* `components/estimator/EstimatorFrame.tsx` is identical across the family
  sites. Do not edit it here; site differences are props.
  `components/estimator/EstimatorAnalytics.tsx` forwards the estimator's events
  to `lib/analytics.ts` and counts a lead on `estimator_completed` only, once
  per page view.
* Calls to action live in `shared/ctaCopy.ts`. The header, mobile menu and
  sticky bar read `FAMILY_BRAND.cta` in `lib/familyBrand.ts` ("Instant
  estimate", `/instant-estimate`); never change `components/family/*`,
  `styles/family-*.css` or `lib/family/*` for this. In-page primaries use
  `components/estimator/InstantEstimateCTA.tsx` ("Get an instant estimate").
  Service pages open `/instant-estimate?project=<id>` through
  `estimatorProjectForService()`; a service with no estimator project keeps
  the request form as its primary. Never send a visitor to an estimator that
  cannot price their project.
* The request form ("Send your list and photos", `#consult`, button
  `components/modals/EstimateCTA.tsx`) is the second path, a written quote from
  a person. Keep a path to a person (form or phone) beside every estimator CTA.
* Wording. Allowed: "instant estimate", "instant preliminary estimate",
  "preliminary price range", "in minutes", "free", "any time, day or night",
  "no appointment", "no waiting for a callback", "no obligation". Not allowed:
  calling it a quote, bid, final price, firm price or guaranteed price; any
  promise about how fast a person replies (`scripts/verify-response-language.mjs`
  stays as it is); "no contact information required" (the estimator asks for
  name, email and phone before the range); a specific number of minutes or
  seconds; em dashes; "near me"; invented numbers or reviews.
* The request form, the project request at `/estimate` and `/estimate/scope`
  (the shared document estimator), the RE-10 page and the chat assistant stay
  mounted. None of them runs this site's own pricing engine any more: see
  "Local estimators retired".
* **The homepage price slider is retired** (owner, 21 November 2026: one
  source of prices). `HandymanPlanningRange` ran this site's own engine and
  showed figures that differed from the instant estimator, so the homepage
  shows `HomeInstantEstimateProjects` (`components/sections`) in its place: a
  heading, one sentence, one button per project the estimator prices for this
  brand (`HOME_ESTIMATOR_PROJECTS` in `shared/ctaCopy.ts`, the handyman list
  in p5-home-co `brands.ts`) to `/instant-estimate?project=<id>`, and the
  request form and the phone beside them. No figure. The slider component
  stays in the repository, unmounted; do not mount it again. The block keeps
  a `#planning-range` anchor for links from outside the site.
  Guard: `tests/home-instant-estimate-block.test.ts` (renders the homepage).
* Guard: `tests/instant-estimate.test.ts` (`npm run verify:instant-estimate`,
  in prebuild).

## Local estimators retired (owner, 29 November 2026)

Owner: "Absolutely nothing can use the old original estimators." The only
prices this site can produce come from the instant estimator framed at
`/instant-estimate` (it runs on p5homeco.com) and the shared document
estimator in `lib/p5` (the released cost book).

* The engines stay in the repository and nothing can reach them:
  `shared/estimateEngine.ts`, `shared/costCatalog.ts`, `shared/costs/`
  (line items, RE-10 repair recipes, the resolver), `shared/legacy/`,
  `shared/p5PlanningSellRates.ts`, `shared/takeoff/bid.ts`,
  `shared/takeoff/costBook.ts`, `shared/plans/estimateInput.ts`. Their own
  verify scripts (`verify:estimate`, `verify:golden`, `verify:re10`) still run
  them in isolation. Do not import one from `app/`, `components/` or
  `server/` again, and do not mount `HandymanPlanningRange`,
  `EstimateResultPanel` or `StickyEstimateBar`.
* Request form and `/api/consultation`: no planning range is attached, read,
  recomputed, stored, emailed or forwarded. A posted `estimate` (an older
  cached page) is accepted and ignored. The request is still saved, the
  customer's confirmation and the team email still go (one team email rule
  unchanged), the lead dashboard and p5 still get the lead, uploads still
  work. This site's team email has no "Internal breakdown"; the customer
  email is the plain acknowledgement with the booking link.
* p5 bridge: `team_internal_notes` and `estimate` are gone from
  `server/services/p5IntakeBridge.ts`. `team_notes` carry the dashboard link,
  the request id and the parcel record only.
* Chat assistant: no pricing tool (`server/services/assistant/tools.ts` has
  `continue_project` and `get_business_info`). It points to
  `/instant-estimate` for a preliminary range and hands a request on to
  `/estimate`; any money figure in a reply is still stripped. The three old
  tool names answer with the same continuation, never a price.
* RE-10: `/re-10-repairs-boise` already frames the instant estimator and the
  shared document estimator; `/api/re10/*` and `/api/estimate-lead` answer
  410. `server/services/re10Lead.ts` and `re10Email.ts` are unreachable.
* Admin: `/admin/pricing` is a notice linking to p5homeco.com/scopes and
  p5homeco.com/admin/pricing. `/api/admin/pricing`, `/api/pricing/unit-costs`
  and `/api/admin/estimate-accuracy` answer 410 ("This calculator has moved
  to the instant estimate").
* Published copy is unchanged: figures from
  `shared/content/p5PublishedFigures.json` are the instant estimator's own,
  and the labor sentence stays ("$95 per hour, with a $135 minimum per visit", the released fixed selling prices since 25 November 2026).
* Guard: `tests/local-estimators-retired.test.ts` (`npm run
  verify:local-estimators`, in prebuild) walks every import from every file
  under `app/` and fails when it reaches an engine; type-only imports are not
  a use. `tests/p5-one-team-email.test.ts` pins that the route, the bridge
  and both emails carry no price.

## Published prices come from the instant estimator (owner, 20 November 2026)

Every handyman job price on a public page (blog posts, guides, FAQs and their
FAQPage data, the downloadable worksheet, llms.txt) is the P5 instant
estimator's preliminary customer range for one stated job, so a visitor who
clicks "Get an instant estimate" is never shown a different story.

* `scripts/pricing/p5-published-figures.mts` (`npm run pricing:p5-figures`,
  needs p5-home-co beside this repository or `P5_HOME_CO_DIR`) runs
  `priceEstimate()` then `customerEstimate()` for every handyman task, brand
  `handyman`, the seed cost book, and writes `shared/content/p5PublishedFigures.json`. The site never
  imports p5-home-co; the JSON is committed.
* Copy states the job ("replacing one faucet you supply"), calls the figure a
  preliminary range from our instant estimate and dates it (November 2026).
  A job the estimator does not price (TV mounting, slow drains, deck work,
  squeaks, wax rings, smart devices) gets no figure: point to the request form.
* No market hourly band. The only hourly figure is the released handyman
  hour ($95, with the $135 visit minimum; `tests/handyman-rate-sitewide-group1.test.ts`
  fails on "$120"), and only where the copy discusses billing. Single-task results do not move with the
  labor rate (they are cost book lines), so the JSON says what was run.
* Guard: `tests/p5-published-figures.test.ts` (`npm run
  verify:published-prices`, in prebuild). A dollar range in copy must be in
  the JSON; any other figure must be on its allowlist with a reason (city
  permit fees, retail part prices, the 1 to 2 percent budgeting rule). Never
  add a job price to the allowlist. When the cost book changes, re-run the
  script and fix the copy until the test passes.
* The homepage planning range (`HandymanPlanningRange`, this site's own
  engine) was retired on 21 November 2026, so no page shows a price that is
  not the estimator's.
* **Labor and the minimum** (owner, 21 November 2026): a job that takes less
  than an hour is billed as one hour at the hourly rate. Every mention says it
  the same way since 25 November 2026: "$95 per hour, with a $135 minimum per
  visit", the fixed selling prices in the pricing release (FAQs, area pages, terms, GBP copy, llms.txt), never in a hero
  paragraph. The neighborhood guides carry no dollar figure at all
  (`scripts/verify-shared-claims.mjs`), so the Boise guide speaks of a visit's
  fixed cost without naming the minimum.
  `tests/home-instant-estimate-block.test.ts` checks each mention.

## One team email per request (owner decision, 17 November 2026)

A request from this site used to put two emails in the shared inbox: this
site's own team email and the "New lead" (or "Details added") email
p5homeco.com sends when the request is forwarded to its intake. The p5 email
is the one that stays. This site's own team email is the fallback.

* `server/services/p5IntakeBridge.ts` posts with `team_alert: "confirm"` and
  returns `{ forwarded, alert }`, never throwing. `alert` is `sent`, `failed`,
  `none`, or `unknown` (no answer, an error, a timeout, an older p5, anything
  that is not exactly one of the three). It waits 30 seconds.
* `server/services/teamEmailGate.ts` decides. `sent`: the shared family inbox
  (`isSharedFamilyInbox()`: `hello@` at p5homeco.com, boisecabinet.co,
  boiseconstruction.co, boiseremodeling.co, boisehandyman.co, boiseadu.co) is
  left out, and any other admin recipient still gets this site's email.
  Anything else, including nothing forwarded: everyone gets it, as before. A
  lead must never end with no team email; when in doubt, send.
* Only the TEAM email waits for the bridge, inside `after()`. The visitor
  response and the customer's confirmation email never wait on p5. Both team
  emails are covered: Step 1 in `app/api/consultation/route.ts` (request,
  callback) and "Details added" in
  `app/api/consultation/details/route.ts`. `skipEmail` still means this site
  sends neither email.
* `team_notes` (`buildRequestTeamNotes()` in
  `server/services/consultationTeamNotes.ts`, at most 40 `Label: value` lines
  of at most 300 characters, "From the website" in the p5 email): the lead
  dashboard link, the saved request id and the county parcel record. Never a
  price, a cost or a margin.
* No price travels with a request (local estimators retired, owner, 29
  November 2026). `team_internal_notes` and `estimate` are no longer built or
  sent: both came from this site's own engine, and the bridge has no such
  field now. A request reaches p5 as a lead with no figure; a price reaches
  p5 only from the instant estimator or the shared document estimator.
* The contract belongs to p5homeco.com (`docs/lead-intake-contract.md` there).
  Do not change the field names here alone.
* Guard: `tests/p5-one-team-email.test.ts`, with `tests/p5-intake-bridge.test.ts`
  and `tests/consultation-details.test.ts` (`npm run verify:one-team-email`, in
  prebuild). Tests use a fake fetch; never post a test to the live intake.

## The document estimator's leads go to P5 (owner decisions, 13, 17 and 18 November 2026)

What the shared document estimator (`lib/p5`, `/estimate/scope`) takes on this
site becomes a P5 lead and a HubSpot deal, and a priced estimate becomes a
QuickBooks customer with an UNSENT estimate, with ONE team email. Both are
posts to p5homeco.com's public lead intake, built by the shared
`lib/p5/p5LeadIntake.ts`. Both are on while `P5_CRM_DELIVERY` is `on`, which
is already set in production: there is no further switch.

* The project request (no price). The `crm` channel in
  `lib/p5/intakeDeliveryRuntime.ts` (brand-owned) is
  `p5LeadIntakeTransport()`: `form: "p5-project-request"`, the brand of the
  primary team the request was routed to (a kitchen request taken here is
  filed under Boise Remodeling Co), the request's lead key as its id, and
  `team_alert: "site"`, because the `team` channel has already emailed the
  team. Without the variable it is `crm-disabled`. Only requests saved since
  18 November 2026 are sent (`P5_REQUEST_LEADS_SINCE` names another moment).
  `lib/p5/intakeCrmValidation.ts` is the same check the channel runs.
* The published estimate. `syncCrm()` in `lib/p5/deliveryAdapter.ts`
  (brand-owned) calls `forwardEstimateToP5(record, key, { brand: "Boise
  Handyman Co" })`: `form: "p5-estimator"`, `team_alert: "site"` (the internal
  estimate record has already been emailed), `request_external_id` (the
  request it answers, so both are one lead) and an `estimate` of kind
  `document`. **Customer amounts only:** no cost, margin, markup, profit,
  contingency or overhead. A refused post throws, and the outbox marks the job
  for review. The old lead dashboard (`LEAD_DASHBOARD_API_URL`) is no longer
  called from the adapter; the request form's own forward
  (`server/services/leadDashboardForward.ts`) is unchanged.
* Keep the forwarder a dynamic `await import('./p5LeadIntake.ts')` inside
  `syncCrm()`: the shared `tests/p5-intake-reply-to.test.ts` runs the adapter
  in a VM with a fixed dependency list.
* The canonical review receiver (`canonicalReviewTransport.ts`,
  `INTAKE_RUNTIME_PROOF.crm`) is not used by this runtime and stays gated. Do
  not activate it.
* `p5LeadIntake.ts`, `documentEstimateFigures.ts`, `manualReview.ts`,
  `submitEndpoint.ts` and `tests/p5-lead-intake.test.ts` are shared: edit them
  in p5-home-co only. They were copied on their own from commit `7e0338c`
  (`documentEstimatorLeads` in `lib/p5/shared-manifest.json`), not by a full
  sync. The contract is p5homeco.com's `docs/lead-intake-contract.md`.
* Guards: `tests/p5-intake-local-crm.test.ts` (the request) and
  `tests/p5-delivery-adapter.test.ts` (the estimate), both brand-owned, with
  the shared `tests/p5-lead-intake.test.ts`. Tests use a fake fetch; never
  post a test to the live intake.

## Scope and one total for customers (owner decision, 16 November 2026)

Every customer-facing estimate shows the full scope of work and ONE price (the
range, or a firm total) for the whole project: no line item, unit, category,
division, room, building or allowance price. This covers the framed instant
estimator (enforced on p5homeco.com) and this site's copy of the shared
document estimator (`lib/p5`: `/estimate/scope`, staff-published estimates,
the customer email, PDF and saved links). `customerPresentation()` in
`lib/p5/customerProjection.ts` is the one customer boundary; edit it in
p5-home-co and apply the same change here, then update
`lib/p5/shared-manifest.json`. Internal records, team emails, the
administrative PDF, the admin page, the CRM payload and QuickBooks keep every
price.

## Publishing to Replit: never approve a DROP

Replit's Republish compares the development database with production and
proposes a migration for the difference. A development database that is behind
makes Replit offer to `DROP TABLE` live tables. On 13 November 2026 this nearly
deleted a real customer estimate on p5homeco.com: the code was pulled and
published without the step below.

Every time, in this order, in the Replit workspace:

1. Pull the latest `main` into the workspace. Redeploy ships the workspace, not GitHub.
2. Run `npm run db:push` against the DEVELOPMENT database, so it matches the drizzle schema in shared/schema.ts.
3. Republish, and read the database step before approving. Approve only "no
   changes" or `CREATE` and `ADD COLUMN` lines you expect.
4. If it shows `DROP` or anything destructive, cancel and stop. Do not publish.

This applies whoever does the pull: a person, Replit's assistant or Claude.
Never run a schema command against the live database. The same checklist is in
`replit.md`, which Replit's assistant reads.

## Interior page refinement (owner approval, 19 November 2026)

Service, city and area landing pages, blog articles and guides follow the
family pattern first built on Boise Remodeling Co. Styles live in
`app/interior-refinement.css` (imported last in `app/layout.tsx`). The homepage
layout and the paid-traffic landing pages (`callFirst`) are unchanged.

* **Landing template** (`components/seo/LandingPageTemplate.tsx`): a fact row
  under the hero (`.lx-facts`, wording already used on the page; never a reply
  time), benefits two across on phones, process steps that swipe on phones,
  and questions as native `<details>` so every answer stays in the HTML. Phones
  keep copy before the photograph in the hero.
* **One closing links block**, "Keep exploring"
  (`components/seo/RelatedLinks.tsx`): places and services as photo cards (a
  swipe row on phones, balanced rows from tablet up), guides and articles as
  one list with thumbnails, and no link shown twice. Cards keep the full
  anchor text for search (`sr-only`); `.lx-cell` stays `position: relative` so
  that hidden text cannot widen the page. A noindexed city combination still
  links to the service page. Do not stack separate link lists under it again.
* **Articles and guides**: quiet header and date line, one "On this page" row
  on phones, downloads and the guide note after the article, one estimate
  prompt at the end on phones, related pages with their photographs. On
  desktop the reading column and the sticky rail fill the container.
* **Photographs.** Each trade's rotation in `shared/cityServiceImages.ts` was
  widened from the owner's photo folder so fewer city pages share a picture.
  A new file needs a description in `shared/imageAlts.ts`; unrelated work never
  fills a trade's slot.
* **Image alt text is local.** Every content image's alt is "<work> in <city>,
  Idaho: <what the picture shows>", built by `localAlt()` in
  `shared/localAlt.ts`. `altForImage()` and `getBlogImageAlt()` apply it; a
  page passes its own service and city, and Boise is the default place. New
  images go through one of those helpers, never a bare string. Brand lockups
  in the shared header and footer keep an empty alt because their link carries
  the company name. Guard: `tests/local-alt.test.ts`.
* **No qualifier beside a photograph** (owner direction). No "inspiration",
  "possibilities", "idea", "concept", "representative" or "tailored to your
  property" in an alt, heading, eyebrow, caption or image sitemap entry. Use a
  plain subject label (the service, with the city where the page has one). Do
  not replace it with wording that claims a photograph is a completed customer
  job.
* `.guide-section-details[open] .guide-section-summary > span` keeps the child
  combinator, so the rule that hides "Tap to expand" cannot hide part of a
  heading.

### Second pass (19 November 2026)

* **Photo rotations follow the display order of cities** (`CITY_SLUGS` in
  `shared/cityServiceImages.ts` matches `SERVICE_AREA_CITY_NAMES`), so two
  cities side by side in a card row take consecutive photographs. Keep three
  or more photographs in a rotation where the photo folder allows; electrical
  has seven (see below) and nothing unrelated fills it.
* **Blog and guide heroes** are assigned in `scripts/generate-blog-image-registry.ts`
  (then `npm run images:blog`). No more than two posts share one photograph,
  apart from the Boise street photo used by three Boise-area guides.
* **Listing cards are compact rows on phones** (`lx-row-card` on `BlogCard`,
  `AreaCard` and the guide index cards): photograph, label and title, the whole
  row a link. Excerpts, dates and "Read" links return from 701px up. Row photos
  use `object-position: 50% 20%` so a square crop never cuts off a head.
* **Buttons match their surface.** On a charcoal band (`surface="gradient"`,
  `ed-on-gradient`) a CTA takes `tone="dark"`; on paper it is the charcoal
  primary. `BlogEndCta`, the landing closing section and the warranty hero were
  each one tone off and nearly invisible.
* **One use per photo holds on paid-traffic pages too** (19 November 2026).
  `LandingPageTemplate` used to repeat the breather and process photos inside
  the long-form block on `callFirst` pages. An inline photo now appears only
  when the page has not already shown it, on every page.
* **Touch targets are 44px on phones and tablets.** The rule at the end of
  `app/interior-refinement.css` (`max-width: 1023px`) covers text links in
  lists, row links, disclosure summaries, phone and text links and topic
  chips. Add a new link style to that selector rather than shrinking it.
  Inline links inside a sentence are exempt.
* **About: "What sets us apart" is tap-to-open** (`WhyChooseUsSection`,
  native `details` sharing one `name`, first one open). Every paragraph stays
  in the HTML. Do not turn it back into ten open paragraphs.
* **Electrical has seven pictures** (19 November 2026): the outlet being
  wired and the two outlet close-ups from the gallery, then four stills the
  owner approved that day (`electrical-gfci-outlet`, `electrical-light-switch`,
  `electrical-ceiling-fan`, `electrical-exterior-wall-light` in
  `public/images/handyman`). Those four are AI-generated, like the rest of
  that library: describe only what a picture shows and never caption one as a
  completed customer job, a recent project or the team's own work. A page and
  its eight nearby-city cards need eleven, so the last cards still fall back
  to their city's area photograph. Never fill the slot with unrelated work.
* **Paid-traffic pages (`callFirst`) take no fact row.** Their hero is followed
  directly by the request form the hero links to; nothing goes between them.
* `docs/interior-route-audit.json` holds a fingerprint of each interior page's
  metadata and schema calls. When a page's metadata changes on purpose, update
  its `seoSignature` in the same commit (`tests/approved-interiors.test.ts`).

### Tablet pass and card photographs (19 November 2026)

* **No Keep exploring card repeats a photograph.** `pickCardImages()` in
  `shared/cityServiceImages.ts` gives each card a picture that is not on the
  page and not in another card: its own trade first, and when the trade has
  none left (electrical holds seven) the card's city area photograph, described
  as the place. A card never shows another trade's work. The template passes
  the page's own photographs as `pageImages`. Guard:
  `tests/explore-card-images.test.ts`.
* **The guide list under the cards is in the same no-repeat set**
  (`shared/exploreReading.ts`, 19 November 2026). A row asks for the picture
  of the page it opens; when the page or a card already shows it, the row
  takes the next free general picture (`READING_FALLBACK_IMAGES`: tools,
  paperwork, a front door), described as what it shows. It never takes a
  trade's work. Every row has a thumbnail; add a general picture to that list
  rather than letting a row go bare. The two drywall pages that open with
  `DrywallSearchHero` swap an inline photograph that would repeat the hero's
  picture for the page's unused hero photograph. The whole page (hero, inline
  photographs, cards, thumbnails) is tested for every service and
  service-in-city page in `tests/explore-card-images.test.ts`.
* **Seven city cards never leave one alone.** The services, areas and about
  grids carry `lx-seven`: two, two and three on tablets, four and three from
  1024. It only acts on a grid of exactly seven. Since the service area became
  nine cities (20 November 2026) those grids hold nine cards, three across
  from 640px (3 x 3), so `lx-seven` is idle there.
* **Tablets (701 to 1023px).** Home repairs is one column (two left the copy a
  110px strip); contact channels are one card per row; the contact hero facts
  are one per line; RE-10 repair groups are one column until 1024. From 1024 to
  1199 the article rail is 280px so the reading column keeps its width.
* **The touch-target rule also applies to any touch screen** (`pointer:
  coarse`), so a tablet held sideways is covered. It is for text links: a phone
  or text link that wraps a whole card carries `block` and is left out, or the
  card shrinks to its text (this hid half of each contact card).
* **A link under a contact card** ("Save our contact") stays visible: the card
  wrapper is a column and the card takes the room that is left.
* **Buttons on the charcoal RE-10 closing band** take `tone="dark"`; the
  primary is the `hero` variant (paper fill). Two were invisible.
* **`tests/ad-landing-hero.test.ts`** knows the two reviewed drywall pages use
  `DrywallSearchHero` (4 November 2026 hero remediation,
  `docs/hero-remediation-20261104.md`): their hero is the focused section plus
  the details section under it. It runs in prebuild with the card photograph
  test (`npm run verify:landing-heroes`).
* **The request form's ids are made above the lazy boundary.**
  `LazyConsultationForm` calls `useId()` and passes `idPrefix`; an id made
  inside the form differed between server and browser (next/dynamic renders one
  more wrapper on the server) and every label and field failed hydration. The
  form's text fields and the blog search field carry `data-clarity-mask="True"`
  in the markup, the same value the masking script in `app/layout.tsx` sets
  before hydration, so the two agree. A new server-rendered text field needs
  the attribute too. Tags on a post or guide are shown once each.

### A replaced photograph gets a new URL (19 November 2026)

The image optimizer (`/_next/image`) answers with a one-year `Cache-Control`
(`minimumCacheTTL` in `next.config.js`; measured live on 19 November 2026:
`max-age=31536000`) and keys its own cache by the image URL. A photograph
replaced under the same file name kept its URL, so returning visitors could
keep the old picture. A file served directly (`/images/...`) answers
`max-age=0` and is not affected.

* `components/VersionedImage.tsx` wraps `next/image` and adds
  `?v=<content hash>` to every replaced file; `components/MarketingImage.tsx`
  goes through it. Import one of the two, never `next/image`
  (`tests/image-versions.test.ts` fails on a direct import outside
  `components/family`).
* The list is `shared/generated/imageVersions.ts`, written by
  `npm run images:versions` (`scripts/build-image-versions.mjs`), which also
  keeps every file's hash in `shared/generated/imageHashes.json`. A file whose
  content differs from its remembered hash joins the list and stays. It was
  seeded with the 70 files replaced since 1 November 2026 (git history).
  **Run `npm run images:versions` after adding or replacing an image**; the
  test in prebuild (`verify:landing-heroes`) fails until you do.
* Page code keeps plain paths everywhere else: alt text, page URLs, sitemaps,
  structured data and the card photograph rules never see the version.
* The shared family chrome is untouched. `components/family/HeroPhoto.tsx` is
  the only shared file that reaches the optimizer and this site does not render
  it.
* `images.localPatterns: [{ pathname: '/**' }]` in `next.config.js` covers every
  local path with or without a query string. Next 15 warns about a query no
  pattern covers and Next 16 refuses it; leaving `search` out is what allows
  the `?v=`. Do not add a `search` value to it.

### Every-page sweep (19 November 2026)

Every public route (the 115 in the sitemap, plus `/handyman`, `/estimate/scope`
and the 404) was captured at 390, 768 and 1440 after the owner found an
unrefined page on a sister site.

* **Phones shorten without losing copy.** `ReadMore` (secondary paragraphs,
  closed below 701px) and `PhoneFold` (a card or step that is tap-to-open on
  phones and plain from 701px) in `components/marketing` are native
  `<details>`: every word stays in the HTML. The RE-10 page uses both (about
  15,600px tall on a phone before, about 11,800px after); landing-page
  long-form sections fold after their first paragraph (not on `callFirst`
  pages). The services index is one row per service on phones. No estimator,
  upload or pricing code changed.
* **Sections fill the container.** A prose section beside its heading uses
  `lx-prose-split` (heading left, copy right from 1024px; a reading column
  below). Question lists are native `<details>` beside their heading (areas,
  site map groups on phones). Do not put a section in a centred `max-w-3xl`
  column that leaves half the desktop empty.
* **No picture twice on a page, articles included.** "Related resources"
  (`RelatedPostCards`) skips the page's hero and its inline figures
  (`pageImages`). Blog and category heroes are pictures no card on that page
  uses: the blog index hero is `wall-prep-ladder`, and category heroes come
  from `HUB_HERO` in `scripts/generate-blog-image-registry.ts`, kept apart from
  `HUB_DEFAULT`. The Eagle Foothills guide has its own foothills photograph
  (`/images/areas/eagle-foothills.webp`). The generator had drifted from the
  registry (Hidden Springs and Harris Ranch); it now carries those keys, so
  `npm run images:blog` is safe to run again.
* **Nothing alone on a last row.** Listing grids with `lx-index-grid` turn a
  lone last card into a row across the grid (tablet and desktop); the Keep
  exploring reading list spans an odd last link and only takes three columns
  when the count fills them.
* **The faded photo strip (`StatementBandSection`) is not used.** It sat under
  another photo band on About and added a third, washed-out photograph on
  Contact.
* Document pages: the "On this page" links are 44px on phones and tablets.
* **Labels are sentence case.** Blog card chips and the article breadcrumb run
  the category through `toSentenceCase()` ("Costs & hiring"). Category pages
  close with the same estimate band as the blog index.
* **Numbered matrix rows below 821px** put a circled step number (`.ed-step-n`)
  beside its line, as the older rule already did for `.ed-small` (About, "What
  you can count on"). It needs the long selector in `app/interior-refinement.css`
  to beat the `design-refresh.css` and `audit-accessibility.css` rules.
* A filled estimate button is never underlined, even inside the site map's
  link styles. On `/handyman` the closing Call and Text pair stacks on phones
  (the phone number wrapped inside two half-width buttons); its hero is
  unchanged.
* **Keep exploring groups of one or two cards.** A group with one card (a
  service offered in one other city) is a wide row, photograph beside the
  name; two cards take two columns on tablets, not two of three.
* Listing grids leave a fourth card alone: four cards are a 2 x 2 grid from
  1024px (`family.css`), and the lone-last-card rule skips them.
* The site map shows service names in sentence case (`siteMapLabel()`); post
  and guide titles, already sentence case, are left as written.
* **No uppercase tracked buttons.** The estimate band (`EstimatePromptBand`:
  blog, categories, guides, services), the 404 and the RE-10 "Show all
  questions" button use the family button (`familyButtonClass`, sentence
  case; paper on charcoal bands). The old `brand`/`brandOutline` variants
  are uppercase; do not use them on a public page. The last one, the
  "Request a quote" secondary in the `callFirst` hero of the paid-traffic
  pages, moved to the family secondary on the owner's word (20 November
  2026); that hero's layout, wording and links are otherwise unchanged.
* Warranty: "What is covered", "How it works" and "What is not covered" stack
  below 1024px; three columns at 768 left about 220px each.

## SEO audit fixes (owner approval and answers, 20 November 2026)

Audit: `seo-audit/handyman/report.md` in the owner's audit folder (S and HM-T
ids), with the cross-site items XS-05, XS-06 and XS-08.

* **Service area is nine cities**: the seven Google Business Profile cities,
  then Middleton and Garden City (`SERVICE_AREA_CITY_NAMES`). The footer,
  `areaServed`, the NAP line, the vCard, the city grids and llms.txt all read
  that list; every published town page is in it
  (`scripts/verify-service-area-cities.ts`).
* **`/instant-estimate` is static.** It does not read `?project` on the
  server: reading `searchParams` made it dynamic and Next streamed its
  metadata into `<body>`. `EstimatorFrame` reads and checks `?project` in the
  browser. Do not read the query in the page again.
* **Indexation.** `/estimate` stays mounted, noindex, follow, and out of the
  sitemaps. `/brand/*.html` answers `X-Robots-Tag: noindex`.
  `/services/home-repairs` is a 308 to `/services` (route removed).
* **Footer registration line** is "P5 Home Co LLC, Idaho Registered
  Contractor #8381215" (`ContractorCredential showHolder`, footer only), the
  one line on every family footer. The DOPL link's accessible name starts with
  its visible words.
* **Parent profiles.** Facebook is `https://www.facebook.com/p5homeco` (the
  numeric URL is the same page), Instagram `https://www.instagram.com/p5_home_co`,
  and the Google Business Profile by place id; all three sit on the parent
  node's `sameAs` (the profile is also its `hasMap`), never this brand's. The
  homepage shows the two verbatim Google reviews of P5 Home Co
  (`shared/googleReviews.ts`, the same file as Boise Remodeling Co) under the
  instant estimate band, labelled as the parent's, with "See our Google
  reviews". No rating, Review or AggregateRating markup. They slide as one
  continuous row of same-size cards that open the whole review (owner, 10
  December 2026): `components/ReviewsCarousel.tsx`, the same file as
  p5homeco.com; it stops on hover, focus, an open review or Pause, and does not
  move with reduced motion.
* **Author.** Articles and guides carry "By Nick Perkins, founder of P5 Home
  Co" linked to `https://p5homeco.com/about`, and a Person author with the
  shared founder `@id`; the Organization stays publisher (`shared/authors.ts`).
* **Images.** Phones up to 480px get `boise-handyman-co-poster-phone.webp`,
  the owner's poster cut to the centre 926 x 1080 they show; the poster and
  video themselves are unchanged. Card and tile images carry slot `sizes`.
  Article and guide heroes load with priority (they are the LCP).


## One approved pricing release (owner, 28 November 2026)

The shared estimator (`lib/p5`) prices from ONE approved release of the cost
book and the bid rules, published by an administrator on p5homeco.com
(`/admin/pricing` there). This site never holds its own copy of the rules.

* `lib/p5/pricingReleaseClient.ts` fetches the active release from
  `https://p5homeco.com/api/pricing/release` with
  `Authorization: Bearer <P5_PRICING_RELEASE_TOKEN>`, checks its schema, its
  digest and that it still holds every catalog code this build uses, and
  keeps it for a minute. A release that fails any check never moves a price:
  the last verified release stays in use, and before that the catalog
  compiled into the build (`P5-BID-2026-11-25`). Without the token the site
  prices from the compiled catalog. `P5_PRICING_RELEASE=off` forces that.
* Pricing code reads the release in scope, never a constant: `activeBook()`,
  `activeBookRow()`, `activeBookVersion()` (`priceBook.ts`),
  `releasedJobPolicies()`, `releasedRushFloors()`, `fixedBookCharge()`,
  `releasedVisitMinimum()` (`netPricingPolicy.ts`). `completeSubmission`,
  staff actions and queued pricing jobs run inside `withSitePricing()`, so one
  request uses one release and a queued job finishes under the version it
  started with. A new pricing entry point must do the same.
* The thirteen files are shared: edit them in p5-home-co only. They were
  copied on their own (`pricingRelease` in `lib/p5/shared-manifest.json`), not
  by a full sync.
* This site's own planning engines in `shared/` are retired and unreachable
  (owner, 29 November 2026): see "Local estimators retired".
## Estimator setup screens (owner, 4 December 2026)

`/admin/p5-estimators` is the shared estimator setup page from p5-home-co, as
an app screen: tabs (Costs, Hours, Requests, Estimates, More), a saved
estimate as its own view with three steps, and the costs of an estimate edited
line by line (`components/P5CostEditor.tsx`) instead of as raw text.

* Shared, edit in p5-home-co only: `app/admin/p5-estimators/page.tsx`,
  `components/P5OverheadReview.tsx`, `components/ProjectServiceDefaultsEditor.tsx`,
  `components/P5CostEditor.tsx`, `tests/p5-cost-editor.test.ts`,
  `scripts/p5-admin-pricing-browser.mjs`. They were copied on their own
  (`adminAppScreens` in `lib/p5/shared-manifest.json`), not by a full sync.
* Brand-owned: `app/admin/p5-estimators/layout.tsx` wraps the page in
  `admin-body p5-admin-app` and loads `app-screens.css`. That stylesheet is
  WRITTEN by `node scripts/p5-admin-app-css.mjs <this repo>` in p5-home-co
  (its admin app blocks, plus the colours this site does not define). Never
  edit it here; run the script again when the app blocks change there. Every
  rule is scoped to that wrapper, so no other page on this site changes.
* The cost fields keep `data-clarity-mask="true"`.

## Shared estimator files stay in step with p5-home-co (owner, 5 December 2026)

Owner: "All of them have to be in sync ... Everything has to run off the P5 cost book." This overrides every older note in this file that says shared files "were copied on their own, not by a full sync".

* The shared estimator (`lib/p5`, the `P5*` components, `app/api/p5-estimator`, `app/admin/p5-estimators/page.tsx`, the `tests/p5-*` and `scripts/p5-*` files named in `lib/p5/shared-manifest.json`) is published from p5-home-co with a FULL sync: `node scripts/p5-sync.mjs --all` there. Never edit one of those files here, and never copy a few on their own.
* A shared change in p5-home-co is not finished until this site has the same files, is merged and is republished. From p5-home-co, `node scripts/p5-sync.mjs --all --dry` must print "0 copied" for this site.
* Two files here are this site's own and must follow a shared change by hand, because the shared code calls them: `lib/p5/intakeDeliveryRuntime.ts` (exports `processIntakeDeliveries(limit, options)` and `deliverSavedIntake()`) and `lib/googleAdsConversion.ts` (`trackGoogleAdsLeadConversion(context, key, { accepted })`: a project request counts as a lead only when it was accepted). `npx tsc --noEmit -p .` shows what is missing after a sync.
* A project request named "[QA]" is delivered like any other (team email, P5 lead, HubSpot deal, the marker kept on the name) so a test can be found and deleted. Only the customer confirmation to `@example.invalid` is skipped.
* Every price this site can show comes from the P5 cost book: the instant estimator framed from p5homeco.com, and the shared document estimator on the release fetched from p5homeco.com. Nothing else here computes a price.

## Cabinetry is priced from ProCraft Cabinetry (owner, 5 December 2026)

Owner: "ProCraft Cabinetry will be our standard pricing source for all cabinetry-related products across every estimate, quote, and bid." Permanent, on every P5 brand and tool. The full rule is in p5-home-co `CLAUDE.md`; this is what applies here.

* Cabinetry product (kitchen cabinets, vanities, built-ins, laundry, mudroom, office, pantry and storage cabinetry, accessories, hardware, trim, fillers and panels) is priced from a ProCraft dealer quote by SKU, with freight, tax, assembly, delivery and installation, under the existing pricing and margin rules. A ProCraft quote beats a cost book allowance, a past estimate, an industry average and a price per foot. A product ProCraft does not carry is flagged for another source; never guess its cost.
* Until a job has a ProCraft quote, its cabinetry is priced from the released P5 cost book and the team is told so (price and flag). On this site that is the shared `lib/p5/cabinetSource.ts` and the internal checks of the document estimator (`buildAdminSummary()`); the instant estimator says it in its team email from p5homeco.com. No price changes and nothing is withheld.
* SKUs, dealer costs and the supplier's name are internal. They never reach a customer view, email, PDF or saved link.
* This site computes no cabinet price of its own and must not start. Nothing here logs in to the ProCraft portal.
* Guard: the shared `tests/p5-cabinet-source.test.ts`.
