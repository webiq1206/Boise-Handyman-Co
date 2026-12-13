import {schemaTime} from './schemaTime';
/**
 * JSON-LD Schema Markup Generators
 * Creates structured data for Google rich snippets and search features
 */

import { BUSINESS_INFO, getBaseUrl } from './seo';
import { SERVICE_AREA_COUNTIES, SERVICE_AREA_LINE, SERVICES } from '@/shared/contentData';
import { SITE_CONFIG, handymanServiceSentence } from '@/shared/siteConfig';
import { P5_SOCIAL } from '@/shared/gbpProfile';

interface SchemaContext {
  '@context': string;
  '@type'?: string | string[];
  [key: string]: unknown;
}

// Get the base URL for schema markup
const baseUrl = getBaseUrl();

/**
 * Stable entity identifiers for a connected @graph. Using fragment-based @ids
 * lets Organization, WebSite, and LocalBusiness reference each other instead of
 * existing as disconnected nodes, and prevents the previous @id collision where
 * every per-city LocalBusiness reused `baseUrl` with different coordinates.
 */
export const ORG_ID = `${baseUrl}/#organization`;
export const LOCALBUSINESS_ID = `${baseUrl}/#localbusiness`;
export const WEBSITE_ID = `${baseUrl}/#website`;

/**
 * The parent entity. Every brand in this family is a DBA of P5 Home Co LLC,
 * not a separate company, and the P5 site already declares this site as one of
 * its `subOrganization` nodes using exactly this `@id` scheme
 * (`{childOrigin}/#organization`). Asserting `parentOrganization` back at P5
 * from this side closes the loop, so the two graphs join into one entity
 * instead of sitting on their domains as strangers.
 *
 * Hardcoded rather than derived: this is a fixed external origin, and the
 * `@id` must match the P5 graph byte for byte or the nodes will not merge.
 */
const P5_ORIGIN = 'https://p5homeco.com';
export const P5_ORG_ID = `${P5_ORIGIN}/#organization`;
export const P5_PARENT_ORGANIZATION = {
  '@type': 'Organization',
  '@id': P5_ORG_ID,
  name: 'P5 Home Co',
  url: P5_ORIGIN,
  // The owner's only profiles are P5 Home Co's Facebook page and Google
  // Business Profile, so they are asserted here on the parent and kept out of
  // this brand's own sameAs.
  sameAs: [P5_SOCIAL.facebook, P5_SOCIAL.instagram, P5_SOCIAL.google, P5_SOCIAL.maps],
  // SEO audit XS-03 and HM-T4 (owner, 20 November 2026): the parent's one
  // Google Business Profile. No rating or review markup anywhere.
  hasMap: P5_SOCIAL.maps,
} as const;

// Organization logo for knowledge-panel / rich-result use. The approved seal on
// a charcoal disc (bone lettering, terracotta ring) is square and stays legible on
// any background, unlike the reverse wordmark which vanished on Google's white
// panels. Served at its native 512px with explicit dimensions.
const LOGO_URL = `${baseUrl}/brand/png/seal/any/boise-handyman-co-seal-on-charcoal-accent-512px.png`;
const LOGO_SIZE = 512;

/**
 * Generate LocalBusiness schema for homepage and location pages
 */
/**
 * Wikipedia URLs for areaServed city disambiguation (entity resolution for
 * knowledge graphs and generative engines). Keys match CITY_SEO_DATA.
 */
const CITY_WIKIPEDIA: Record<string, string> = {
  Boise: 'https://en.wikipedia.org/wiki/Boise',
  Meridian: 'https://en.wikipedia.org/wiki/Meridian,_Idaho',
  Eagle: 'https://en.wikipedia.org/wiki/Eagle,_Idaho',
  Nampa: 'https://en.wikipedia.org/wiki/Nampa,_Idaho',
  Kuna: 'https://en.wikipedia.org/wiki/Kuna,_Idaho',
  Star: 'https://en.wikipedia.org/wiki/Star,_Idaho',
  Middleton: 'https://en.wikipedia.org/wiki/Middleton,_Idaho',
  Caldwell: 'https://en.wikipedia.org/wiki/Caldwell,_Idaho',
  'Garden City': 'https://en.wikipedia.org/wiki/Garden_City,_Idaho',
};

/** Schema-only E.164. Visible pages keep SITE_CONFIG.phone. */
function schemaTelephone(tel: string = SITE_CONFIG.phoneTel): string {
  const digits = tel.replace(/\D/g, '');
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (national.length === 10) {
    return `+1-${national.slice(0, 3)}-${national.slice(3, 6)}-${national.slice(6)}`;
  }
  return '+1-208-477-1169';
}

const SCHEMA_TELEPHONE = schemaTelephone();

/**
 * LocalBusiness and Organization areaServed: one City node per service-area city (the nine official cities),
 * then the two counties. City Wikipedia sameAs stays. Counties are named only.
 */
function businessAreaServed() {
  return [
    ...BUSINESS_INFO.serviceArea.map((area) => ({
      '@type': 'City' as const,
      name: area,
      ...(CITY_WIKIPEDIA[area] ? { sameAs: CITY_WIKIPEDIA[area] } : {}),
    })),
    ...SERVICE_AREA_COUNTIES.map((name) => ({
      '@type': 'AdministrativeArea' as const,
      name,
    })),
  ];
}

/**
 * Shared Person node. The @id lives on p5homeco.com so Handyman, Construction,
 * and P5 resolve to one Nick Perkins entity. worksFor points at the parent
 * organization, which is the same @id parentOrganization uses.
 */
const founderPerson = {
  '@type': 'Person' as const,
  '@id': `${P5_ORIGIN}/#nick-perkins`,
  name: SITE_CONFIG.founderName,
  worksFor: { '@id': P5_ORG_ID },
};

/**
 * Public locality only. The website does not publish a street address or
 * precise premises coordinates; the owner retains verification records.
 * Region and country stay ISO codes. The ZIP is 83646. areaServed lists the
 * service-area cities, then Ada County and Canyon County. Nothing on this graph
 * publishes a street.
 */
export function publicPostalAddress() {
  return {
    '@type': 'PostalAddress' as const,
    addressLocality: SITE_CONFIG.address.city,
    addressRegion: SITE_CONFIG.address.state,
    postalCode: SITE_CONFIG.address.postalCode,
    addressCountry: 'US',
  };
}

const customerServiceContact = {
  '@type': 'ContactPoint' as const,
  contactType: 'customer service',
  telephone: SCHEMA_TELEPHONE,
  areaServed: 'US-ID',
  availableLanguage: 'English',
};

const CONTRACTOR_CREDENTIAL = {
  '@type': 'EducationalOccupationalCredential' as const,
  credentialCategory: 'registration',
  name: 'Idaho Registered Contractor',
  identifier: '8381215',
  recognizedBy: {
    '@type': 'GovernmentOrganization' as const,
    name: 'Idaho Division of Occupational and Professional Licenses',
    url: 'https://dopl.idaho.gov/con/',
  },
};

export function generateLocalBusinessSchema(city?: string): SchemaContext {
  // The service area is expressed via areaServed, without publishing a
  // premises location. The optional city customizes the description.
  return {
    '@context': 'https://schema.org',
    // Schema.org has no dedicated Handyman type; HomeAndConstructionBusiness is
    // the closest LocalBusiness subtype for repair/maintenance/install work.
    '@type': 'HomeAndConstructionBusiness',
    name: BUSINESS_INFO.name,
    legalName: BUSINESS_INFO.legalName,
    description: handymanServiceSentence(city || 'Boise'),
    image: `${baseUrl}/images/handyman/hero-door-repair.webp`,
    logo: LOGO_URL,
    '@id': LOCALBUSINESS_ID,
    url: baseUrl,
    // parentOrganization stays on https://p5homeco.com/#organization.
    parentOrganization: P5_PARENT_ORGANIZATION,
    hasCredential: CONTRACTOR_CREDENTIAL,
    telephone: SCHEMA_TELEPHONE,
    email: BUSINESS_INFO.email,
    employee: founderPerson,
    contactPoint: customerServiceContact,
    address: publicPostalAddress(),
    openingHoursSpecification: Object.entries(BUSINESS_INFO.hours).map(([day, hours]) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: day.charAt(0).toUpperCase() + day.slice(1),
      opens: hours === 'Closed' ? undefined : schemaTime(hours.split(' - ')[0]),
      closes: hours === 'Closed' ? undefined : schemaTime(hours.split(' - ')[1]),
    })).filter(spec => spec.opens),
    priceRange: '$$',
    areaServed: businessAreaServed(),
    ...(BUSINESS_INFO.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: BUSINESS_INFO.rating,
            reviewCount: BUSINESS_INFO.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(BUSINESS_INFO.founded ? { foundingDate: BUSINESS_INFO.founded } : {}),
    slogan: 'Boise\'s Local Handyman Service',
    paymentAccepted: 'Cash, Credit Card, Check',
    currenciesAccepted: 'USD',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Handyman Services',
      itemListElement: SERVICES.map((s) => ({
        '@type': 'Offer',
        url: `${baseUrl}/services/${s.slug}`,
        itemOffered: {
          '@type': 'Service',
          name: s.name,
          description: s.shortDescription,
        },
      })),
    },
    ...(BUSINESS_INFO.sameAs.length ? { sameAs: BUSINESS_INFO.sameAs } : {}),
  };
}

/**
 * WebSite schema for homepage entity graph
 */
export function generateWebSiteSchema(): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: BUSINESS_INFO.name,
    url: baseUrl,
    description: `Handyman service for ${SERVICE_AREA_LINE}, Idaho.`,
    publisher: { '@id': ORG_ID },
    // NOTE: SearchAction intentionally omitted. The previous target
    // (/blog?q={search_term_string}) had no search handler, which advertised a
    // sitelinks search box that does not work. Re-add only when on-site search
    // is implemented.
  };
}

/**
 * Generate Service schema for individual service pages
 */
export function generateServiceSchema(serviceName: string, serviceDescription: string, city?: string): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: serviceName,
    description: serviceDescription,
    provider: {
      '@type': 'HomeAndConstructionBusiness',
      '@id': LOCALBUSINESS_ID,
      name: BUSINESS_INFO.name,
      telephone: SCHEMA_TELEPHONE,
      email: BUSINESS_INFO.email,
      priceRange: '$$',
      parentOrganization: P5_PARENT_ORGANIZATION,
      hasCredential: CONTRACTOR_CREDENTIAL,
      employee: founderPerson,
      contactPoint: customerServiceContact,
      // Served cities stay on areaServed; only the public locality is emitted.
      address: publicPostalAddress(),
    },
    areaServed: city ? {
      '@type': 'City',
      name: city,
      addressCountry: 'US',
      addressRegion: 'ID',
    } : businessAreaServed(),
    serviceType: serviceName,
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      priceCurrency: 'USD',
    },
  };
}

/**
 * Generate BreadcrumbList schema for navigation
 */
export function generateBreadcrumbSchema(breadcrumbs: Array<{ name: string; url: string }>): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${baseUrl}${crumb.url}`,
    })),
  };
}

/**
 * Generate Organization schema for brand identity
 */
export function generateOrganizationSchema(): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: BUSINESS_INFO.name,
    legalName: BUSINESS_INFO.legalName,
    parentOrganization: P5_PARENT_ORGANIZATION,
    ...(BUSINESS_INFO.alternateName.length
      ? { alternateName: BUSINESS_INFO.alternateName }
      : {}),
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: LOGO_URL,
      width: LOGO_SIZE,
      height: LOGO_SIZE,
    },
    description: 'Locally owned handyman service for the Treasure Valley. Drywall repair, painting, minor plumbing and electrical, carpentry and trim, mounting and assembly, and general home maintenance with upfront quotes.',
    ...(BUSINESS_INFO.founded ? { foundingDate: BUSINESS_INFO.founded } : {}),
    // founder is gated: only emitted once a real named founder is supplied in
    // BUSINESS_INFO.founderName (see seo-audit/trust-signal-map.md).
    ...(BUSINESS_INFO.founderName
      ? {
          founder: {
            '@type': 'Person',
            name: BUSINESS_INFO.founderName,
            url: `${baseUrl}/about#team`,
          },
        }
      : {}),
    telephone: SCHEMA_TELEPHONE,
    email: BUSINESS_INFO.email,
    address: publicPostalAddress(),
    areaServed: businessAreaServed(),
    contactPoint: customerServiceContact,
    knowsAbout: [
      'drywall repair and patching',
      'interior and exterior painting',
      'minor plumbing repairs',
      'minor electrical repairs',
      'carpentry and trim repair',
      'door and window adjustment',
      'TV, shelf, and furniture mounting and assembly',
      'fence and deck repair',
      'gutter cleaning and minor gutter repair',
      'caulking and weatherproofing',
      'tile and grout repair',
      'home maintenance and punch-list work',
    ],
    ...(BUSINESS_INFO.sameAs.length ? { sameAs: BUSINESS_INFO.sameAs } : {}),
  };
}

/**
 * Generate Review schema for testimonials
 */
export function generateReviewSchema(reviews: Array<{
  author: string;
  rating: number;
  text: string;
  /** Optional ISO date. Omitted from output when not provided. */
  date?: string;
}>): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': LOCALBUSINESS_ID,
    name: BUSINESS_INFO.name,
    hasCredential: CONTRACTOR_CREDENTIAL,
    // AggregateRating is gated on a real, populated review count. Emitting a
    // zero/empty rating would publish a misleading 0-star signal, so it is only
    // included once BUSINESS_INFO.rating/reviewCount reflect genuine reviews.
    ...(BUSINESS_INFO.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: BUSINESS_INFO.rating,
            reviewCount: BUSINESS_INFO.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    review: reviews.map(review => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: review.author,
      },
      ...(review.date ? { datePublished: review.date } : {}),
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating,
        bestRating: 5,
        worstRating: 1,
      },
      reviewBody: review.text,
    })),
  };
}

/**
 * Generate FAQPage schema for FAQ sections
 */
export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Generate Article schema for blog posts
 */
export function generateArticleSchema(article: {
  title: string;
  description: string;
  publishedAt: string;
  /** Last revision date; falls back to publishedAt. */
  updatedAt?: string;
  /**
   * Author name. When this is a real person (not the organization name), the
   * author is emitted as a Person entity linked to /about#team for E-E-A-T.
   * When omitted or equal to the org name, the Organization is the author.
   */
  author?: string;
  authorUrl?: string;
  image?: string;
  slug: string;
  /** Defaults to /blog/ */
  pathPrefix?: 'blog' | 'guides' | 'resources';
}): SchemaContext {
  const prefix = article.pathPrefix ?? 'blog';
  const isPersonAuthor =
    !!article.author && article.author.trim() !== BUSINESS_INFO.name;
  const isFounder = isPersonAuthor && article.author?.trim() === SITE_CONFIG.founderName;
  const author = isFounder
    ? {
        // The shared founder node (same @id as the P5 graph), so articles on
        // every family site resolve to one Nick Perkins.
        ...founderPerson,
        jobTitle: 'Founder',
        url: article.authorUrl ?? `${P5_ORIGIN}/about`,
      }
    : isPersonAuthor
    ? {
        '@type': 'Person',
        name: article.author,
        url: article.authorUrl ?? `${baseUrl}/about#team`,
      }
    : { '@type': 'Organization', '@id': ORG_ID, name: BUSINESS_INFO.name };

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${baseUrl}/${prefix}/${article.slug}` + '#article',
    url: `${baseUrl}/${prefix}/${article.slug}`,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    headline: article.title,
    description: article.description,
    image: article.image,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author,
    publisher: {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: BUSINESS_INFO.name,
      logo: { '@type': 'ImageObject', url: LOGO_URL, width: LOGO_SIZE, height: LOGO_SIZE },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${baseUrl}/${prefix}/${article.slug}`,
    },
  };
}

/**
 * Generate HowTo schema for step-by-step process pages
 */
export function generateHowToSchema(howTo: {
  name: string;
  description: string;
  url: string;
  steps: Array<{ name: string; text: string }>;
}): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: howTo.name,
    description: howTo.description,
    url: `${baseUrl}${howTo.url}`,
    step: howTo.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export function generateCollectionPageSchema(page: {
  title: string;
  description: string;
  url: string;
  items: Array<{ name: string; url: string }>;
}): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${baseUrl}${page.url}`,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    name: page.title,
    description: page.description,
    url: `${baseUrl}${page.url}`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: page.items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: `${baseUrl}${item.url}`,
      })),
    },
  };
}

/**
 * Generate WebPage schema
 */
export function generateWebPageSchema(page: {
  title: string;
  description: string;
  url: string;
  /** Adds SpeakableSpecification on this node instead of a second WebPage node for the same URL. */
  speakable?: boolean;
}): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${baseUrl}${page.url}`,
    inLanguage: 'en-US',
    name: page.title,
    description: page.description,
    url: `${baseUrl}${page.url}`,
    ...(page.speakable
      ? { speakable: { '@type': 'SpeakableSpecification', cssSelector: ["[data-speakable='summary']"] } }
      : {}),
    isPartOf: {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: BUSINESS_INFO.name,
      url: baseUrl,
    },
    publisher: {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: BUSINESS_INFO.name,
    },
  };
}

/**
 * Generate SpeakableSpecification schema for AI assistants and voice search
 */
export function generateSpeakableSchema(page: {
  name: string;
  url?: string;
  path?: string;
}): SchemaContext {
  const pagePath = page.url ?? page.path ?? '/';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${baseUrl}${pagePath.startsWith('/') ? pagePath : `/${pagePath}`}`,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    name: page.name,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ["[data-speakable='summary']"],
    },
    url: `${baseUrl}${pagePath.startsWith('/') ? pagePath : `/${pagePath}`}`,
  };
}

function stripSchemaContext(schema: SchemaContext): Record<string, unknown> {
  const { '@context': _context, ...rest } = schema;
  return rest;
}

/**
 * Consolidated @graph for the homepage so audit crawlers detect LocalBusiness
 * and related entities from a single JSON-LD block.
 */
export function generateHomePageSchemaGraph(
  faqs: Array<{ question: string; answer: string }>,
): SchemaContext {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      stripSchemaContext(generateOrganizationSchema()),
      // The HomeAndConstructionBusiness node is emitted once, on every page,
      // by app/layout.tsx (SiteBusinessSchema). Repeating it here put the same
      // @id on the homepage twice (SEO audit, XS-12 note).
      stripSchemaContext(generateWebSiteSchema()),
      stripSchemaContext(generateFAQSchema(faqs)),
      stripSchemaContext(
        generateSpeakableSchema({
          path: '/',
          name: 'Boise Handyman Co, Handyman Services in the Treasure Valley',
        }),
      ),
    ],
  };
}

export type { SchemaContext };
