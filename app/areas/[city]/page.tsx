import ProjectNextStep from "@/components/ProjectNextStep";
import { InteriorPage } from '@/components/approved/InteriorLayout';
import { JsonLd } from '@/components/seo/JsonLd';
import type { LandingProof,LandingSection } from '@/components/seo/LandingPageTemplate';
import { LandingPageTemplate } from '@/components/seo/LandingPageTemplate';
import { withBrandPageMetadata } from '@/lib/brand-page-metadata';
import {
landingAreaBusinessSchema,
landingBreadcrumbs,
landingFAQSchema,
} from '@/lib/landing-schema';
import { buildPageMetadata,isCityServiceNoindex } from '@/lib/page-metadata';
import { generateSpeakableSchema } from '@/lib/schema';
import { CITY_SEO_DATA,serviceCityAnchor } from '@/lib/seo';
import { areaPath,cityServicePath,CITY_SLUGS,getCityBySlug,servicePath } from '@/lib/seo-routes';
import { getAreaImageSet } from '@/shared/cityServiceImages';
import { LOCATION_GUIDES } from '@/shared/content/locationGuides';
import { getCountyLabel,SERVICES } from '@/shared/contentData';
import { guidePath } from '@/shared/contentHubs';
import { getGalleryProjectsForCity } from '@/shared/galleryData';
import { getCityLocalSection } from '@/shared/cityPageFacts';
import { areaPageFaqs,getAreaIntro } from '@/shared/seoContent';
import { SITE_CONFIG } from '@/shared/siteConfig';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  return CITY_SLUGS.map((city) => ({ city }));
}

export async function generateMetadata(
  props: {
    params: Promise<{ city: string }>;
  }
) {
  const params = await props.params;
  const cityData = getCityBySlug(params.city);
  if (!cityData) return {};
  return withBrandPageMetadata(await (buildPageMetadata({
    kind: 'area',
    cityName: cityData.name,
    citySlug: cityData.slug,
    path: areaPath(cityData.slug),
  })), "/areas/[city]");
}

const planningQuestions: Record<string, { question: string; answer: string }> = {
  "boise": {"question": "What photos help with a Boise drywall repair quote?", "answer": "Send one photo of the full wall and a close view with a ruler beside the damage. Note the ceiling height, surface texture and whether you have matching paint."},
  "meridian": {"question": "Can I group several repairs for one Meridian visit?", "answer": "Send one room-by-room list with photos and quantities. Flag any missing parts so the team can confirm which jobs fit one visit and which need a return trip."},
  "eagle": {"question": "What should I include when requesting exterior trim repair in Eagle?", "answer": "Photograph the full side of the house and the damaged section from ground level. Mention the height, access restrictions and whether you want the repaired trim painted."},
  "nampa": {"question": "How do I describe a door that sticks in my Nampa home?", "answer": "Note where the door rubs, whether it latches and when the problem began. Include a photo of the whole frame and a close view of the uneven gap."},
  "kuna": {"question": "What details help price a furniture assembly job in Kuna?", "answer": "Send the product link or model number, the number of pieces and the room where each item belongs. Mention stairs, boxed deliveries and any requested wall attachment."},
  "star": {"question": "What should I send for a wall mounting quote in Star?", "answer": "Share the item dimensions, weight, bracket model and a photo of the intended wall. Note the mounting height and whether hardware came with the item."},
  "middleton": {"question": "How do I describe a fence repair near Middleton?", "answer": "Count the affected posts, panels and gates. Include a wide photo showing access and a closer view of the damage, plus the fence material and approximate height."},
  "caldwell": {"question": "What makes a move-out repair list easier to quote in Caldwell?", "answer": "Group items by room and separate required repairs from optional touch-ups. Include your handover date, matching paint availability and a photo of each issue."},
  "garden-city": {"question": "What access details matter for a Garden City condo repair?", "answer": "Include parking instructions, stairs or elevator access, building work hours and any check-in requirements. Send the repair photos separately so each item can be scoped."},
};

export default async function AreaPage(props: { params: Promise<{ city: string }> }) {
  const params = await props.params;
  const city = getCityBySlug(params.city);
  if (!city) notFound();

  const seo = CITY_SEO_DATA[city.name];
  const county = getCountyLabel(city.county);
  const path = areaPath(city.slug);
  const overview = getAreaIntro(city);
  const images = getAreaImageSet(city.slug);
  const localNote = `We serve ${city.name} homeowners across ${county}${seo ? `, including ${seo.neighborhoods.slice(0, 3).join(', ')}` : ''}. Share your repair list and requested dates; the team confirms scope, pricing and availability after review.`;

  const neighborhoods = seo?.neighborhoods ?? [];
  const landmarks = seo?.landmarks ?? [];
  const indianCreekNote =
    city.slug === 'kuna' || city.slug === 'caldwell'
      ? 'Indian Creek is the creek that runs through Kuna, Nampa, and Caldwell. Indian Creek Plaza is in Caldwell.'
      : undefined;

  // Link only the city x service pages that are in the index. The others are
  // noindex, follow, and linking them from every area page spent crawl budget
  // on pages that cannot rank, so those services link to their service page.
  const indexedCount = SERVICES.filter((s) => !isCityServiceNoindex(s.slug, city.slug)).length;
  const cityGuide = LOCATION_GUIDES.find((g) => g.guideType === 'location' && g.linkedCities?.includes(city.slug));
  const serviceIntro =
    indexedCount === SERVICES.length
      ? `Explore the specific services we offer in ${city.name} below. Each links to a dedicated ${city.name} page with local details, typical jobs, and pricing guidance.`
      : indexedCount === 0
        ? `Every service below is available in ${city.name}. Each link goes to the service page, with the typical jobs and how pricing works; the quote process and pricing are the same in ${city.name} as everywhere else we work.`
        : `Explore the services we offer in ${city.name} below. Where a service has a dedicated ${city.name} page the link goes there; the others go to the service page, with the typical jobs and how pricing works.`;
  // Service anchors carry the searched term and the city ("drywall repair in
  // Kuna") whichever page they point at.
  const serviceLinks = [
    ...SERVICES.map((s) => ({
      label: serviceCityAnchor(s.slug, s.name, city.name),
      href: isCityServiceNoindex(s.slug, city.slug) ? servicePath(s.slug) : cityServicePath(s.slug, city.slug),
    })),
    ...(cityGuide ? [{ label: `${city.name} home repair guide`, href: guidePath(cityGuide.slug) }] : []),
    { label: `RE-10 inspection repairs in ${city.name}`, href: '/re-10-repairs-boise' },
  ];
  // The links sit in a two-column rule list; keep the count even.
  if (serviceLinks.length % 2 === 1) serviceLinks.push({ label: 'All handyman services', href: '/services' });

  const sections: LandingSection[] = [
    {
      heading: `Handyman services in ${city.name}`,
      paragraphs: [
        `${SITE_CONFIG.name} is a locally owned handyman service covering ${city.name} and the surrounding ${county} area. Whether it is a drywall patch, a dripping faucet, a sticking door, a TV that needs mounting, or a whole to-do list, every job runs the same way: an upfront quote from photos, an agreed arrival time, and a one-trip fix whenever the work allows.`,
        serviceIntro,
      ],
      links: serviceLinks,
    },
    {
      heading: `Neighborhoods we serve in ${city.name}`,
      paragraphs: [
        neighborhoods.length
          ? `We work throughout ${city.name}, including ${neighborhoods.join(', ')}. Housing stock varies between these areas, from newer subdivision builds to older homes with settled doors, aging caulk, and original fixtures, so we ask the right questions up front and arrive with materials that suit the house.`
          : `We work throughout ${city.name}, from newer subdivision builds to older homes with settled doors, aging caulk, and original fixtures, and we arrive with materials that suit the house.`,
        ...(indianCreekNote ? [indianCreekNote] : []),
        landmarks.length
          ? `As a local team familiar with ${city.name} landmarks like ${landmarks.slice(0, 3).join(', ')}, scheduling is genuinely local: a real arrival time, a confirmation before we head out, and never a travel surcharge.`
          : `As a local team, scheduling is genuinely local: a real arrival time, a confirmation before we head out, and never a travel surcharge.`,
      ],
    },
    {
      heading: `Seasonal home maintenance in ${county}`,
      paragraphs: [
        `The ${county} seasons set the rhythm for home upkeep: gutters want cleaning in late fall before the first freeze, caulking and weatherstripping pay for themselves when refreshed before winter, and fence, deck, and exterior repairs are best done spring through fall while concrete and sealants can cure. Interior work, drywall, paint, plumbing, electrical, and mounting, runs year-round.`,
        seo?.climate
          ? `The local ${seo.climate} is hard on the small stuff - caulk lines crack with freeze-thaw cycles, doors swell and shrink, and exterior finishes fade - which is exactly the work a scheduled handyman visit keeps ahead of.`
          : `The Treasure Valley climate is hard on the small stuff - caulk lines crack with freeze-thaw cycles, doors swell and shrink, and exterior finishes fade - which is exactly the work a scheduled handyman visit keeps ahead of.`,
      ],
    },
    getCityLocalSection(city),
  ];

  // Comparison pairs only - no seeded testimonials or star ratings
  // until genuine, verified reviews exist.
  const cityProjects = getGalleryProjectsForCity(city.slug);
  const proof: LandingProof | undefined =
    cityProjects.length > 0
      ? {
          projects: cityProjects.map((p) => ({
            title: p.title,
            description: p.description,
            beforeImageUrl: p.beforeImageUrl,
            afterImageUrl: p.afterImageUrl,
          })),
        }
      : undefined;

  const h1 = `Handyman in ${city.name}, Idaho`;
  const existingFaqs = areaPageFaqs(city);

  const planning = planningQuestions[city.slug];
  const faqs = planning ? [planning, ...existingFaqs] : existingFaqs;
  const schemas = [
    landingBreadcrumbs([
      { name: 'Home', url: '/' },
      { name: 'Service areas', url: '/areas' },
      { name: city.name, url: path },
    ]),
    landingAreaBusinessSchema(city.name),
    landingFAQSchema(faqs),
    generateSpeakableSchema({ path, name: h1 }),
  ];

  return (
    <InteriorPage kind="areas"><>
      <JsonLd data={schemas} />
      <LandingPageTemplate
        h1={h1}
        speakableSummary={overview}
        overview={overview}
        heroImageUrl={images.hero}
        breatherImageUrl={images.breather}
        processImageUrl={images.process}
        manifestPath={path}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Service areas', href: '/areas' },
          { name: city.name },
        ]}
        benefits={[
          `Local service in ${city.name} and ${county}`,
          'One accountable local contact',
          'Upfront quote before any work starts',
          'Visits planned around the agreed scope',
        ]}
        localNote={localNote}
        sections={sections}
        proof={proof}
        proofHeading={`${city.name} repair details`}
        showEstimatePrompt
        faqs={faqs}
        related={{ variant: 'area', citySlug: city.slug }}
      />
      <ProjectNextStep topic={city.slug} />
    </></InteriorPage>
  );
}
