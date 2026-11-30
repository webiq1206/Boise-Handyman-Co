import Image from '@/components/VersionedImage';
import { InteriorHero,InteriorPage } from '@/components/approved/InteriorLayout';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AreaCard } from '@/components/marketing/AreaCard';
import { EstimatePromptBand } from '@/components/marketing/EstimatePromptBand';
import { Section } from '@/components/marketing/Section';
import { InstantEstimateCTA } from '@/components/estimator/InstantEstimateCTA';
import { Reveal } from '@/components/Reveal';
import { JsonLd } from '@/components/seo/JsonLd';
import { withBrandPageMetadata } from '@/lib/brand-page-metadata';
import { buildCanonical,FEED_ALTERNATES,fitDescription } from '@/lib/page-metadata';
import { generateBreadcrumbSchema } from '@/lib/schema';
import { getBaseUrl } from '@/lib/seo';
import { servicePath } from '@/lib/seo-routes';
import { CITY_HERO_IMAGES } from '@/shared/cityServiceImages';
import { SERVICE_AREA_CITIES,SERVICES,serviceHeading } from '@/shared/contentData';
import { CTA_SECONDARY } from '@/shared/ctaCopy';
import { altForImage } from '@/shared/imageAlts';
import { localAlt, subjectForService } from '@/shared/localAlt';
import { getServiceBackground } from '@/shared/serviceBackgrounds';
import { SITE_CONFIG } from '@/shared/siteConfig';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FamilyButton } from '@/components/family/Button';
import type { ReactNode } from 'react';

/** Keeps the last two words together so a short heading does not end on one word. */
function keepTail(label: string): ReactNode {
  const words = label.trim().split(/\s+/);
  if (words.length < 3) return label;
  return (
    <>
      {words.slice(0, -2).join(' ')}{' '}
      <span className="mobile-keep">{words.slice(-2).join(' ')}</span>
    </>
  );
}

const TITLE = 'Handyman Services | Treasure Valley';
const DESCRIPTION =
  fitDescription('Handyman services in Boise, Meridian, Eagle, Nampa and the Treasure Valley: drywall repair, painting, minor plumbing and electrical, carpentry, mounting, and home maintenance, quoted upfront.');

export const metadata: Metadata = withBrandPageMetadata(({
  title: { absolute: `${TITLE} | ${SITE_CONFIG.name}` },
  description: DESCRIPTION,
  alternates: { canonical: buildCanonical('/services'), types: FEED_ALTERNATES },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: buildCanonical('/services'),
    type: 'website',
    images: [{ url: '/images/og-default.png', width: 1200, height: 630, alt: SITE_CONFIG.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/images/og-default.png'],
  },
}), "/services");

export default function ServicesIndexPage() {
  const base = getBaseUrl().replace(/\/$/, '');

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Services', url: '/services' },
  ]);

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Handyman Services',
    itemListElement: SERVICES.map((service, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: service.name,
      url: `${base}${servicePath(service.slug)}`,
    })),
  };

  return (
    <InteriorPage kind="services"><>
      <JsonLd data={[breadcrumbSchema, itemListSchema]} />

      <InteriorHero layout="editorial">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Services' }]} />
        <p className="ed-eyebrow mt-8" style={{ color: 'rgb(255 255 255 / 0.72)' }}>Our services</p>
        <h1 className="ed-display ed-statement-display text-inverse-foreground">
          Handyman services in Boise{' '}
            <em className="not-italic" style={{ color: 'var(--ed-accent)' }}>and the Treasure Valley</em>
        </h1>
        <p className="ed-lede mt-8 max-w-[44ch] text-inverse-foreground/85">
          Handyman services in Boise and the Treasure Valley include small repairs, installs and
            maintenance, quoted upfront as one written price. The team reviews your repair list and confirms scope, materials and the visit plan before scheduling.
        </p>
      </InteriorHero>

      {/* Approved photo-led service directory. */}
      <section className="interior-service-grid" aria-label="All services">{SERVICES.map(service=><Link className="interior-service-card" href={servicePath(service.slug)} key={service.slug}><Image src={getServiceBackground(service.slug)} alt={altForImage(getServiceBackground(service.slug), { subject: subjectForService(service.slug) }) ?? localAlt(service.name)} width={900} height={675} sizes="(max-width: 700px) 112px, (max-width: 1023px) 50vw, 400px"/><div><h2>{keepTail(serviceHeading(service.name))}</h2><ArrowRight size={18} aria-hidden="true"/></div><p>{service.shortDescription}</p></Link>)}</section>

      <EstimatePromptBand
        title={
          <>
            Share your repair list before{' '}
              <em className="not-italic" style={{ color: 'var(--ed-accent)' }}>you book</em>
          </>
        }
        description="Send your repair, install or maintenance details for team review. Scope, pricing and availability are confirmed before scheduling."
      />

      <Section surface="bone" spacing="xl" edge>
        <div className="ed-shell">
          <div className="ed-split ed-split-end">
            <Reveal>
              <p className="ed-eyebrow">Treasure Valley</p>
              <h2 className="ed-h2 ed-statement-wide">
                Serving communities across{' '}
                <em className="not-italic" style={{ color: 'var(--ed-accent)' }}>the valley</em>
              </h2>
            </Reveal>
            <Reveal delay={60}>
              <p className="ed-body">
                We serve every Ada and Canyon County community below with the same fair pricing.
                  Choose your city for local details and scheduling.
              </p>
            </Reveal>
          </div>
          <div className="lx-seven mt-[clamp(40px,5vw,72px)] grid gap-4 sm:grid-cols-3">
            {SERVICE_AREA_CITIES.map((city, i) => (
              <Reveal key={city.slug} delay={Math.min(i, 7) * 40}>
                <AreaCard city={city} imageSrc={CITY_HERO_IMAGES[city.slug]} />
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <Section surface="gradient" spacing="lg" edge>
        <div className="ed-shell">
          <div className="ed-split ed-split-center">
            <h2 className="ed-h2 ed-statement">
              Ready to get it{' '}
                <em className="not-italic" style={{ color: 'var(--ed-accent)' }}>fixed?</em>
            </h2>
            <div>
              <p className="ed-body">
                Send your details and photos, or call to discuss the scope and next steps before scheduling. Intake only: no on-screen price. The team follows up with a price.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 [&>*]:w-full sm:[&>*]:w-auto">
                {/* Owner decision, 13 November 2026: the estimator is the primary; the request form stays beside it. */}
                <InstantEstimateCTA tone="dark" trackingLocation="services_closing" />
                <FamilyButton href="/#consult" variant="secondary" tone="dark">{CTA_SECONDARY}</FamilyButton>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </></InteriorPage>
  );
}
