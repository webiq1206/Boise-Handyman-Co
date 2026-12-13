/**
 * Per-city area page copy for the Treasure Valley area pages.
 * Other cities keep the shared template in shared/seoContent.ts.
 * Visible FAQ text and FAQPage schema both read this array, in this order.
 */
export interface AreaFaq {
  question: string;
  answer: string;
}

export interface AreaCityCopy {
  intro: string;
  faqs: AreaFaq[];
}

export const AREA_CITY_COPY: Record<string, AreaCityCopy> = {
  boise: {
    intro:
      "Boise's houses have some age on them: the median home was built in 1986, and about 17% of the city's housing predates 1960 (Census ACS 2020-2024). Boise Handyman Co takes care of the small stuff those homes collect, from drywall cracks and sticking doors to dripping faucets, loose deck boards, and a TV that needs mounting, with a written quote and visit plan based on the agreed scope.",
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          'Small repairs, installs, and maintenance around Boise homes: patching drywall, touching up paint, fixing minor plumbing and electrical problems, repairing doors and carpentry, mounting TVs and assembling furniture, mending fences, decks, and gutters, and caulking or weatherproofing. Timing is confirmed after scope review.',
      },
      {
        question: 'How does pricing work?',
        answer:
          "You get one written quote upfront, before work starts. Materials are billed at cost on their own line, and grouping a few tasks per visit is the best value (every job gets a written quote first).",
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          "No. We don't do full remodels, additions, or work that needs a general contractor or major permits. Our focus is small jobs done well. If your Boise project is bigger than that, we're glad to point you to contractors we trust.",
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Boise, Idaho?',
        answer:
          'Yes. Boise is core Treasure Valley territory for us, Downtown, the East End, and Southwest Boise included. We handle small repairs, installs, and maintenance anywhere in the city, and quotes and pricing match everywhere else we work.',
      },
      {
        question: 'Which small jobs need a permit in Boise?',
        answer:
          "More than people expect. The City of Boise homeowner guide requires a plumbing permit to install or replace a water heater, an electrical permit to add an outlet or light fixture, and a building permit for a deck more than 12 inches high or a fence over seven feet. Low-voltage outdoor lighting needs none. Work that needs a licensed trade or a major permit is out of our scope, and we refer it out honestly.",
      },
      {
        question: 'Anything special about older and historic Boise homes?',
        answer:
          'Two things. Roughly four in ten Boise homes (42%) predate 1980, and older houses tend to show doors that have settled, caulk that has aged, and original fixtures. And in a Boise historic district, the city requires a Certificate of Appropriateness from Planning for many exterior changes, including windows and siding, before that work starts.',
      },
      {
        question: "What photos help with a Boise drywall repair quote?",
        answer: "Send one photo of the full wall and a close view with a ruler beside the damage. Note the ceiling height, surface texture and whether you have matching paint.",
      },
    ],
  },
  meridian: {
    intro:
      "Most of Meridian's housing is young: about 70% of homes were built in 2000 or later, and 82% are detached single-family houses (Census ACS 2020-2024). Newer doesn't mean maintenance-free, and Boise Handyman Co covers the punch lists that come with it across Meridian, including drywall cracks, caulk lines, loose fixtures, fence panels, and mounting jobs, all quoted upfront as one written price.",
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          'The small stuff on your Meridian list: drywall patches and paint touch-ups, minor electrical and plumbing fixes, door and carpentry repair, furniture assembly, TV mounting, gutter, deck, and fence repair, plus caulk and weatherproofing. Small repairs, installs, and maintenance, with timing confirmed after scope review.',
      },
      {
        question: 'How does pricing work?',
        answer:
          "Before anything starts, you get a single upfront written quote. Materials show up as a separate line at cost, and stacking a few jobs into the same trip gives you the best value.",
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          "Not those. Full remodels, additions, and jobs that call for a general contractor or major permits fall outside what we do. We'd rather do small jobs well, and for a larger Meridian project we're happy to send you to contractors we trust.",
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Meridian, Idaho?',
        answer:
          'Yes, Meridian is a core part of our service area, from Paramount to Lochsa Falls. Small repairs, installs, and maintenance anywhere in town get the same upfront quoting and the same rates we use across the Treasure Valley.',
      },
      {
        question: 'Do I need a permit for a fence or shed in Meridian?',
        answer:
          'For a fence, yes: Meridian requires a Residential Fence permit (R-FEN), listed at $10 on the city fee schedule, with a drawing of the placement but no plan review. A one-story detached shed of 200 sq ft or less needs no building permit, though setbacks and HOA rules still apply, and any electrical work needs its own permit.',
      },
      {
        question: 'How wet does Meridian get, and when should exterior work happen?',
        answer:
          'Not very. A CoCoRaHS gauge 4.8 miles south-southeast of Meridian averages about 12.8 inches of precipitation a year in NOAA\'s 1991-2020 normals, with January at 1.43 inches and July at just 0.37. Dry summers suit fence, deck, and exterior caulk work, and interior jobs run year-round.',
      },
      {
        question: 'What do Meridian homes usually need from a handyman?',
        answer:
          'Meridian’s housing stock is dominated by subdivision homes built from the 1990s onward, so builder-grade caulk, fixtures, and hardware wear out on a predictable clock, often across a whole street at once. Homes under five years old mostly need settling repairs; homes past fifteen need the first real replacement wave. The Meridian home repair guide walks through it by the age of the house.',
      },
      {
        question: 'Can you handle RE-10 inspection repairs on a Meridian home sale?',
        answer:
          'Yes. Meridian is inside our Treasure Valley service area, and RE-10 repairs run the same way here as in Boise: upload the RE-10 and the inspection report, confirm the list with us, and get one written price before work starts. The RE-10 page explains the process for agents and sellers.',
      },
      {
        question: "Can I group several repairs for one Meridian visit?",
        answer: "Send one room-by-room list with photos and quantities. Flag any missing parts so the team can confirm which jobs fit one visit and which need a return trip.",
      },
    ],
  },
  nampa: {
    intro:
      "Nampa's homes run the full range, with about 15% built before 1960 and 22% since 2010 (Census ACS 2020-2024), so one street can need very different fixes. Boise Handyman Co covers Nampa and Canyon County with the fix-it work: one written price before work starts, materials at cost, and visits planned around the agreed scope.",
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          'In Nampa we handle repairs, installs, and upkeep: sticking doors and carpentry, drywall holes, minor plumbing and electrical fixes, paint touch-ups, furniture assembly, wall-mounted TVs, fences, gutters, and decks, and caulking and weatherproofing.',
      },
      {
        question: 'How does pricing work?',
        answer:
          'You see the price as one upfront written quote before work begins. Materials are listed separately at cost, and if you group several small tasks you get the best value.',
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          "No, those sit outside our scope: full remodels, additions, and anything that has to involve a general contractor or major permits. We stay focused on doing small jobs well, and we'll gladly pass a bigger Nampa project to contractors we trust.",
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Nampa, Idaho?',
        answer:
          'Yes. Nampa is one of our core Treasure Valley cities, with Greenhurst on the map. Every small repair, install, or maintenance job here is quoted and priced exactly as it would be anywhere else we work.',
      },
      {
        question: 'Does Nampa require a permit to replace or repair a fence?',
        answer:
          "Yes. Nampa's Planning and Zoning fence permit, a $10 nonrefundable fee, covers residential fences that are built, replaced, or substantially repaired in city limits. The city's handout caps fences at 6 feet, limits front-yard fences to 3 feet solid or 4 feet open-vision, and keeps them 36 inches from fire hydrants.",
      },
      {
        question: 'Does outdoor lighting need a permit in Nampa?',
        answer:
          "It depends on voltage. Nampa's residential FAQ says low-voltage outdoor lighting needs no electrical permit, while 110-volt lighting does. The same FAQ exempts interior painting, flooring, and cabinets, but requires a permit once framing is exposed or plumbing fixtures are relocated.",
      },
      {
        question: 'What do Nampa homes usually need from a handyman?',
        answer:
          'Nampa’s housing runs from early-1900s homes near downtown to subdivisions still being built. Older-core homes bring plaster, original doors and windows, and mature-tree gutter duty; newer subdivision homes need settling repairs and builder-grade part swaps on a predictable clock. The Nampa home repair guide goes decade by decade.',
      },
      {
        question: 'Can you handle RE-10 inspection repairs on a Nampa home sale?',
        answer:
          'Yes. Nampa is inside our Treasure Valley service area, and RE-10 repairs run the same way here as in Boise: upload the RE-10 and the inspection report, confirm the list with us, and get one written price before work starts. The RE-10 page explains the process for agents and sellers.',
      },
      {
        question: "How do I describe a door that sticks in my Nampa home?",
        answer: "Note where the door rubs, whether it latches and when the problem began. Include a photo of the whole frame and a close view of the uneven gap.",
      },
    ],
  },
  eagle: {
    intro:
      'Eagle summers run hot: 1991-2020 NOAA normals at the Boise airport, the nearest official weather station, average about 55 days a year at 90°F or above. That sun is hard on exterior paint, caulk, and deck boards. Boise Handyman Co handles that upkeep across Eagle, along with indoor repairs and installs, and quotes every job as one written price before work starts.',
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          'Small repairs, installs, and maintenance for Eagle homes. That covers TV mounting and furniture assembly, caulking and weatherproofing, carpentry and door repair, drywall patching, touch-up painting, minor plumbing or electrical fixes, and repairs to fences, decks, and gutters. Timing is confirmed after scope review.',
      },
      {
        question: 'How does pricing work?',
        answer:
          'One upfront written quote, delivered before any work begins. Materials appear on their own line at cost, and the best value comes from bundling several tasks into the same visit.',
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          'No. Additions, full remodels, and work that requires a general contractor or major permits are beyond us. Small jobs done well is the whole idea, and if your Eagle project is larger, we can recommend contractors we trust.',
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Eagle, Idaho?',
        answer:
          "Yes. Eagle is in our core coverage, Banbury and Floating Feather included. We do small repairs, installs, and maintenance throughout Eagle, at the same upfront quotes and pricing you'd get elsewhere in the valley. Our Eagle Foothills guide covers hillside homes.",
      },
      {
        question: "What are Eagle's rules for a front-yard fence?",
        answer:
          "Any residential fence or retaining wall in a front yard or along a street needs a Fence Permit from Eagle Planning and Zoning, regardless of height. Fences over 6 feet also need a building permit, and fences on common lots require Design Review first, according to the City of Eagle's fences and retaining walls page.",
      },
      {
        question: 'How old are homes in Eagle?',
        answer:
          "Mostly newer. Census ACS 2020-2024 estimates put Eagle's median year built at 2007, with 86% of homes detached single-family houses. Even newer homes need regular attention to caulk lines, door adjustments, and exterior touch-ups as they go through freeze-thaw seasons.",
      },
      {
        question: "What should I include when requesting exterior trim repair in Eagle?",
        answer: "Photograph the full side of the house and the damaged section from ground level. Mention the height, access restrictions and whether you want the repaired trim painted.",
      },
    ],
  },
  kuna: {
    intro:
      "Kuna's homes are some of the newest in the valley, with a median build year of 2008 and roughly 15% built in 2020 or later, per Census ACS 2020-2024 estimates. We take on the small jobs Kuna homeowners collect, from first-year punch lists to fence and gutter repairs, with one written price upfront, materials at cost, and never a travel surcharge.",
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          'Fence, deck, and gutter repair; caulking and weatherproofing; drywall patching; painting touch-ups; door and carpentry repair; minor plumbing and electrical fixes; TV mounting and furniture assembly. In short, the small repairs, installs, and maintenance Kuna homes need, with timing confirmed after scope review.',
      },
      {
        question: 'How does pricing work?',
        answer:
          "You'll see one upfront written quote before work starts. Materials are a separate at-cost line, and the best deal is a visit that knocks out several items at once.",
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          "No, we leave full remodels, additions, and general-contractor or major-permit work to others. We do small jobs well, and when a Kuna project outgrows that, we're glad to refer it to contractors we trust.",
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Kuna, Idaho?',
        answer:
          'Yes. Kuna sits in our core Treasure Valley area. Indian Creek is the creek that runs through Kuna, Nampa, and Caldwell, and Indian Creek Plaza is in Caldwell. Repairs, installs, and maintenance in Kuna are quoted the same way, and priced the same, as every other place we work.',
      },
      {
        question: 'What does a Kuna fence permit cost?',
        answer:
          "The City of Kuna Building Department's fee schedule lists a $25 residential fence application fee, and a $65 reinstatement fee for patio or fence permits. Confirm current requirements with the department at 751 W 4th Street before a new or replacement fence goes in.",
      },
      {
        question: 'When does Kuna get its wet weather?',
        answer:
          "Mostly in winter. In NOAA's 1991-2020 normals, the volunteer CoCoRaHS gauge 1.5 miles south-southeast of Kuna records roughly 11.8 inches a year: 1.35 inches in an average January versus 0.29 in July. That's why gutter cleaning before the first freeze and caulk refreshes before winter pay off.",
      },
      {
        question: 'What do Kuna homes usually need from a handyman?',
        answer:
          'Kuna’s stock splits between very new subdivision homes and rural acreage properties. New builds need settling repairs and the install list; acreage properties need perimeter and outbuilding upkeep, and open ground means fences and gates take more wind than most in the valley. The Kuna home repair guide covers both.',
      },
      {
        question: 'Can you handle RE-10 inspection repairs on a Kuna home sale?',
        answer:
          'Yes. Kuna is inside our Treasure Valley service area, and RE-10 repairs run the same way here as in Boise: upload the RE-10 and the inspection report, confirm the list with us, and get one written price before work starts. The RE-10 page explains the process for agents and sellers.',
      },
      {
        question: "What details help price a furniture assembly job in Kuna?",
        answer: "Send the product link or model number, the number of pieces and the room where each item belongs. Mention stairs, boxed deliveries and any requested wall attachment.",
      },
    ],
  },
  caldwell: {
    intro:
      "Caldwell's median home was built in 2003, yet about 15% of its housing was built before 1960 (Census ACS 2020-2024), so one week can bring a modern fixture swap and a settled original door. Boise Handyman Co works across Caldwell with repairs, installs, and upkeep, priced upfront in writing.",
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          'Drywall patching, door and carpentry repair, paint touch-ups, minor plumbing and electrical fixes, weatherproofing and caulking, fence and deck and gutter repair, TV mounting, furniture assembly: those are the Caldwell jobs we take on, small repairs, installs, and maintenance, with timing confirmed after scope review.',
      },
      {
        question: 'How does pricing work?',
        answer:
          'Each job is written up as a single upfront quote before work starts. Materials are a separate line billed at cost. Bundling tasks together is the best value for Caldwell homeowners.',
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          "No. Remodels, additions, and projects that need major permits or a general contractor aren't in our scope. Small jobs, done well, are what we do; for larger Caldwell work, we're glad to connect you with contractors we trust.",
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Caldwell, Idaho?',
        answer:
          'Yes. Caldwell is core service territory, with Wilson among its neighborhoods. Indian Creek is the creek that runs through Kuna, Nampa, and Caldwell, and Indian Creek Plaza is in Caldwell. Small repairs, installs, and upkeep throughout Caldwell carry identical upfront quoting and pricing to anywhere else in our service area.',
      },
      {
        question: 'Is a permit needed for a fence in Caldwell?',
        answer:
          "Caldwell's Department of Building Safety treats fences as a miscellaneous project: you complete the building permit application and the city does a minimal review. Any electrical, plumbing, or mechanical work needs its own separate permit, per the city's residential permit packet.",
      },
      {
        question: 'When do freezes start and end around Caldwell?',
        answer:
          "NOAA's 1991-2020 normals for the Deer Flat Dam station by Lake Lowell, southwest of Caldwell, put the median last spring freeze around April 23 and the first fall freeze around October 18. That window is the best time for exterior caulking, deck, and fence repairs, while interior work runs all year.",
      },
      {
        question: 'What do Caldwell homes usually need from a handyman?',
        answer:
          'Caldwell’s stock spans a historic core, mid-century neighborhoods, new subdivisions, and surrounding acreage. Older homes need repair carpentry and paint kept ahead of the weather; new builds need settling fixes and installs; acreage brings long fences, outbuildings, and well-water fixture wear. The Caldwell home repair guide covers each.',
      },
      {
        question: 'Can you handle RE-10 inspection repairs on a Caldwell home sale?',
        answer:
          'Yes. Caldwell is inside our Treasure Valley service area, and RE-10 repairs run the same way here as in Boise: upload the RE-10 and the inspection report, confirm the list with us, and get one written price before work starts. The RE-10 page explains the process for agents and sellers.',
      },
      {
        question: "What makes a move-out repair list easier to quote in Caldwell?",
        answer: "Group items by room and separate required repairs from optional touch-ups. Include your handover date, matching paint availability and a photo of each issue.",
      },
    ],
  },
  star: {
    intro:
      'Star is the youngest city we serve: about half its homes went up in 2010 or later, and 90% are single-family detached (Census ACS 2020-2024). We help Star homeowners with the repairs, installs, and maintenance that new, settling houses need, quoted upfront as one written price with materials at cost.',
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          'For Star homes we mount TVs, assemble furniture, patch drywall, touch up paint, make minor electrical and plumbing repairs, fix carpentry and doors, repair fences, decks, and gutters, and caulk and weatherproof. Timing for these tasks is confirmed after scope review.',
      },
      {
        question: 'How does pricing work?',
        answer:
          "You'll get one upfront written quote first, before we start. Materials are their own at-cost line, and combining multiple tasks in a single visit is where the best value is.",
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          'No. Full remodels and additions, along with anything calling for a general contractor or major permits, sit outside our scope. We keep to small jobs done well and happily refer larger Star projects to contractors we trust.',
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Star, Idaho?',
        answer:
          'Yes, Star is part of our core coverage, including Star River Ranch. Small repairs, installs, and maintenance across Star are quoted and priced just as in the rest of the Treasure Valley.',
      },
      {
        question: 'When does a Star home project need a permit?',
        answer:
          "Star's building FAQ lists fences over 6 feet, decks 30 or more inches above grade, re-roofing, siding replacement over 100 sq ft, sheds of 200 sq ft or more, and patio covers or pergolas, among others. A concrete slab of any size needs no building permit. Larger permitted work is outside our scope and gets referred out.",
      },
      {
        question: 'When should Star homeowners schedule exterior work?',
        answer:
          'Between freezes. The Boise Airport station, the official weather site closest to Star, has a median last spring freeze near April 24 and a first fall freeze near October 21 in NOAA\'s 1991-2020 normals. Gutters are best cleaned in late fall, before that first freeze.',
      },
      {
        question: "What should I send for a wall mounting quote in Star?",
        answer: "Share the item dimensions, weight, bracket model and a photo of the intended wall. Note the mounting height and whether hardware came with the item.",
      },
    ],
  },
  middleton: {
    intro:
      "Middleton's housing is newer than most: the median home was built in 2009, and about one in eight went up in 2020 or later (Census ACS 2020-2024). Boise Handyman Co handles the small repairs, installs, and maintenance those homes need across Middleton and Canyon County, quoting each job upfront and confirming the visit plan after scope review.",
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          "Mounting a TV, assembling furniture, patching drywall, touching up paint, fixing a minor plumbing or electrical problem, repairing a door or other carpentry, mending fences, decks, and gutters, refreshing caulk and weatherproofing: that's the Middleton work we do. It's all small repairs, installs, and maintenance, with timing confirmed after scope review.",
      },
      {
        question: 'How does pricing work?',
        answer:
          "First you get a written quote, one upfront price before anything starts. Materials go on a separate line at cost, and lining up several tasks for one visit gives you the best value.",
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          "No. A full remodel, an addition, or a job that calls for a general contractor or major permits is outside our lane, because doing small jobs well is the point. If your Middleton project is bigger, we'll refer you to contractors we trust.",
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Middleton, Idaho?',
        answer:
          'Yes, we cover Middleton as part of our core Treasure Valley area, Middleton Heights included. Availability is confirmed after scope review, and every small repair, install, or maintenance job in town carries the same upfront quotes and pricing as the rest of our area.',
      },
      {
        question: 'Does a fence in Middleton need a permit?',
        answer:
          'Not if it follows the code. Middleton exempts residential fencing that complies with city code from the building permit requirement. That code caps residential fences at 6 feet, allows a 3-foot privacy fence or a 4-foot see-through fence in front and side-street setbacks, and prohibits electric and barbed wire fences except when containing animals or in an industrial zone.',
      },
      {
        question: 'When do freezes start and stop around Middleton?',
        answer:
          "Using 1991-2020 NOAA data from the long-term Nampa Sugar Factory station, which lies roughly 7 miles south-southeast, the typical last frost of spring falls near April 29 and the first of fall near October 13, a growing season of roughly 164 days. Exterior caulk, paint, and fence repairs fit best inside that window.",
      },
      {
        question: 'What do Middleton homes usually need from a handyman?',
        answer:
          'Middleton combines a small-town core, working acreage, and a growing ring of new subdivisions. Newer subdivision homes need settling repairs and installs; older town and farm properties need repair carpentry, and acreage brings long fence runs, outbuildings, and well-water fixture wear. The Middleton home repair guide covers each.',
      },
      {
        question: 'Can you handle RE-10 inspection repairs on a Middleton home sale?',
        answer:
          'Yes. Middleton is inside our Treasure Valley service area, and RE-10 repairs run the same way here as in Boise: upload the RE-10 and the inspection report, confirm the list with us, and get one written price before work starts. The RE-10 page explains the process for agents and sellers.',
      },
      {
        question: "How do I describe a fence repair near Middleton?",
        answer: "Count the affected posts, panels and gates. Include a wide photo showing access and a closer view of the damage, plus the fence material and approximate height.",
      },
    ],
  },
  'garden-city': {
    intro:
      "Garden City is about 6 miles from the Boise Airport weather station, where NOAA's 1991-2020 normals record about 17.6 inches of snow a season and average December and January lows near 25°F. Boise Handyman Co provides handyman services for Garden City homes and the rest of Ada County: small repairs, installs, and maintenance, quoted upfront with the visit plan confirmed after scope review.",
    faqs: [
      {
        question: 'What kinds of jobs do you take on?',
        answer:
          'Garden City jobs we handle include fence, gutter, and deck repair, minor electrical and plumbing fixes, drywall patching and painting touch-ups, door and carpentry fixes, assembling furniture and mounting TVs, and caulking and weatherproofing. Small repairs, installs, and maintenance, with timing confirmed after scope review.',
      },
      {
        question: 'How does pricing work?',
        answer:
          'The price is written up as one upfront quote that you approve before work starts. Materials are billed separately at cost, and putting several jobs on one visit is the best value.',
      },
      {
        question: 'Do you handle remodels or large projects?',
        answer:
          'No, not those. We skip full remodels and additions, plus any job requiring a general contractor or major permits, so we can focus on small jobs done well. Larger Garden City work gets referred to contractors we trust.',
      },
      {
        question: 'How do I get started?',
        answer:
          "Call or text to discuss your repair list, or send details and optional photos through the inquiry form. The team reviews the scope, prepares a quote and confirms availability before scheduling.",
      },
      {
        question: 'Do you serve Garden City, Idaho?',
        answer:
          'Yes. Garden City falls within our core Treasure Valley coverage. We take care of small repairs, installs, and maintenance throughout the city, and quotes and prices are identical to anywhere else we go.',
      },
      {
        question: 'Which small jobs skip the permit in Garden City?',
        answer:
          "Garden City's building code exempts painting, papering, tiling, carpeting, cabinets, and countertops; work with a total value of $500 or less; fences up to 7 feet; decks no more than 12 inches above grade that don't serve the required exit door; and one-story sheds up to 200 sq ft. Exempt work still has to meet code and zoning rules.",
      },
      {
        question: 'Are there fence rules near the Greenbelt in Garden City?',
        answer:
          'Yes. The city prohibits fences and retaining walls within 5 feet of the Greenbelt or Nature Path travel way, and fences 5 to 15 feet from it, or next to a public park, are limited to 3.5 feet unless screening conditions are met. Fences along a public street or in a front setback are limited to 3.5 feet unless they sit behind a building or are set back at least 10 feet for landscaping, and rear or side yard fences between homes top out at 6 feet.',
      },
      {
        question: "What access details matter for a Garden City condo repair?",
        answer: "Include parking instructions, stairs or elevator access, building work hours and any check-in requirements. Send the repair photos separately so each item can be scoped.",
      },
    ],
  },
};

export function getAreaCityCopy(slug: string): AreaCityCopy | undefined {
  return AREA_CITY_COPY[slug];
}
