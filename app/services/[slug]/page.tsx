import ProjectNextStep from "@/components/ProjectNextStep";
import { InteriorPage } from '@/components/approved/InteriorLayout';
import { JsonLd } from '@/components/seo/JsonLd';
import {
LandingPageTemplate,
type LandingSection,
} from '@/components/seo/LandingPageTemplate';
import { isAdCallFirstPath } from '@/lib/adLandingPaths';
import { withBrandPageMetadata } from '@/lib/brand-page-metadata';
import {
landingBreadcrumbs,
landingFAQSchema,
landingServiceSchema
} from '@/lib/landing-schema';
import { buildPageMetadata,isCityServiceNoindex } from '@/lib/page-metadata';
import { generateSpeakableSchema } from '@/lib/schema';
import { SERVICE_SLUGS,getServiceBySlug,servicePath } from '@/lib/seo-routes';
import { SERVICE_AREA_CITIES, serviceHeading } from '@/shared/contentData';
import { CTA_ESTIMATE, estimatorProjectForService, instantEstimateHref } from '@/shared/ctaCopy';
import { getFeaturedGalleryProject } from '@/shared/galleryData';
import { SERVICE_SEO_CONTENT } from '@/shared/seoContent';
import { getServiceImageSet } from '@/shared/serviceBackgrounds';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
) {
  const params = await props.params;
  const service = getServiceBySlug(params.slug);
  if (!service) return {};
  return withBrandPageMetadata(await (buildPageMetadata({
    kind: 'service',
    serviceName: service.name,
    serviceSlug: service.slug,
    path: servicePath(service.slug),
  })), "/services/[slug]");
}

export default async function ServicePage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const service = getServiceBySlug(params.slug);
  const content = SERVICE_SEO_CONTENT[params.slug];
  if (!service || !content) notFound();

  const path = servicePath(service.slug);
  const faqs = content.faqs;
  const answerFirst =
    service.slug === 'drywall-repair' || service.slug === 'carpentry-trim-repair'
      ? {
          heading:
            service.slug === 'drywall-repair'
              ? 'What drywall repair in Boise covers'
              : 'What carpentry and trim repair in Boise covers',
          paragraphs: [service.shortDescription, content.overview],
        }
      : undefined;
  const pageFaqs =
    answerFirst
      ? [
          ...faqs,
          {
            question:
              service.slug === 'drywall-repair'
                ? 'What does drywall repair in Boise include?'
                : 'What does carpentry and trim repair in Boise include?',
            answer: `${service.shortDescription} ${content.overview}`,
          },
        ]
      : faqs;
  const images = getServiceImageSet(service.slug);
  const featuredProject = getFeaturedGalleryProject(service.slug);
  const serviceLC = service.name.toLowerCase();

  /* Cost guidance is no longer one of the long-form sections: it renders as
     the template's dedicated cost-and-timeline band directly after the hero,
     where the visitor's first question gets answered first. */
  // Owner decision, 13 November 2026: where an estimator project prices this
  // service, the cost band leads with the instant estimate. The existing
  // request paths stay beside it.
  const estimateProject = estimatorProjectForService(service.slug);
  const costGuidance = content.costGuidance
    ? {
        heading: content.costGuidance.heading,
        paragraphs: content.costGuidance.paragraphs,
        links: [
          ...(estimateProject ? [{ label: CTA_ESTIMATE, href: instantEstimateHref(estimateProject) }] : []),
          { label: 'Request a repair estimate', href: '/estimate' },
          { label: 'Discuss your repair list', href: '/contact#consult' },
        ],
      }
    : undefined;

  const sections: LandingSection[] = [
    ...(service.slug === "home-maintenance" ? [{
      heading: "Which repairs can I group into one visit?",
      paragraphs: [
        "For example, list one sticking door, two shelves and a small drywall patch on one request. Note which room each job is in and who has the materials. A patch may need extra drying time, so confirm whether painting will need another visit.",
        "For inspection repairs, keep the report item numbers and requested completion date with the list. A preferred date is only a request until the team confirms it.",
      ],
      links: [
        { label: "Choose my repair tasks", href: "/instant-estimate?project=handyman" },
        { label: "Check wall patch sizes", href: "/services/drywall-repair" },
        { label: "Use the seasonal checklist", href: "/blog/seasonal-home-maintenance-checklist-boise" },
      ],
    }] : []),
    ...(service.slug === 'drywall-repair'
      ? [{
          heading: 'What to send for a drywall repair quote',
          paragraphs: [
            'Share a wide photo and a close photo of each damaged area with something for scale. Include the number of patches, approximate sizes, whether the damage is on a wall or ceiling, the ceiling height and any access restrictions.',
            'Describe the existing texture and tell us whether you have matching paint, including the color and sheen if known. For water damage, explain the cause and whether the leak has been fixed. These details help us review preparation, finish expectations and the visit plan before quoting.',
          ],
          links: [
            { label: 'Plan drywall repair at a Boise address', href: '/services/drywall-repair/boise' },
            { label: 'Paint touch-ups and small repaints', href: '/services/painting-touch-ups' },
            { label: 'Send repair details and optional photos', href: '/contact#consult' },
          ],
        }]
      : []),
    ...(content.typicalJobs?.length
      ? [
          {
            heading: `Typical ${serviceLC} jobs`,
            paragraphs: [
              `The calls we get for ${serviceLC} look like this: ${content.typicalJobs.join('; ')}. If your job sounds like one of these, it is squarely in scope. If it is bigger, we will say so upfront and point you to the right specialty contractor instead of stretching a handyman visit around it.`,
            ],
          },
        ]
      : []),
    {
      heading: `${serviceHeading(service.name)} across the Treasure Valley`,
      paragraphs: [
        `We provide ${serviceLC} throughout the Treasure Valley. The same upfront quotes apply everywhere in Ada and Canyon County, so where you live never inflates the price.`,
        `Choose a city below for local ${serviceLC} details, or send photos of the job for an upfront quote.`,
      ],
      // Only city pages that are in the index (the sitemap's rule). A
      // noindexed combination cannot rank, so it does not get the link.
      links: SERVICE_AREA_CITIES.filter((c) => !isCityServiceNoindex(service.slug, c.slug)).map((c) => ({
        label: `${serviceHeading(service.name)} in ${c.name}`,
        href: `/services/${service.slug}/${c.slug}`,
      })),
    },
    {
      heading: `Why book a handyman for ${serviceLC}`,
      paragraphs: [
        `Specialty contractors are built for big projects, which is why small ${serviceLC} jobs get ignored, wait weeks, or carry minimum charges out of proportion to the work. A handyman service is built the other way: small jobs are the whole business, so they get quoted quickly, scheduled promptly, and finished in one visit whenever the work allows.`,
        // The pricing model, inclusions, and one-trip framing are already
        // stated as scannable bullets above (benefits/inclusions) - this
        // paragraph adds only what those lists don't: the honest-scope close.
        `And when a job genuinely needs a licensed specialty contractor, we say so and refer you to one, rather than learning on your house.`,
      ],
    },
    ...(content.outOfScope
      ? [
          {
            heading: content.outOfScope.heading,
            paragraphs: content.outOfScope.paragraphs,
          },
        ]
      : []),
  ];

  const schemas = [
    landingBreadcrumbs([
      { name: 'Home', url: '/' },
      { name: 'Services', url: '/services' },
      { name: serviceHeading(service.name), url: path },
    ]),
    landingServiceSchema(service.name, content.overview),
    landingFAQSchema(pageFaqs),
    generateSpeakableSchema({ path, name: content.headline }),
  ];

  return (
    <InteriorPage kind="services"><>
      <JsonLd data={schemas} />
      <LandingPageTemplate
        paidService={service.slug === "drywall-repair" || service.slug === "home-maintenance" ? service.slug : undefined}
        callFirst={isAdCallFirstPath(path)}
        h1={content.headline}
        speakableSummary={content.overview}
        overview={content.overview}
        heroImageUrl={service.slug === 'home-maintenance' ? '/images/handyman/toolbag-ready.webp' : images.hero}
        breatherImageUrl={images.breather}
        processImageUrl={images.process}
        manifestPath={path}
        planningFrom={undefined}
        costGuidance={costGuidance}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Services', href: '/services' },
          { name: serviceHeading(service.name) },
        ]}
        benefits={content.benefits}
        inclusions={content.inclusions}
        timeline={content.timeline}
        processSteps={content.processSteps}
        sections={sections}
        featuredProject={featuredProject}
        showEstimatePrompt
        answerFirst={answerFirst}
        faqs={pageFaqs}
        related={{ variant: 'service', serviceSlug: service.slug }}
      />
      <ProjectNextStep topic={service.slug} />
    </></InteriorPage>
  );
}
