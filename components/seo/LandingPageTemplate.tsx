import { ReadingCopy } from '@/components/marketing/GuideContentBlocks';
import { ExpandDetailsOnAnchor } from '@/components/marketing/ExpandDetailsOnAnchor';
import { LazyConsultationForm as ConsultationForm } from "@/components/LazyConsultationForm";
import { QuoteFormAnchor } from "@/components/QuoteFormAnchor";
import { LandingContactActions } from "@/components/marketing/LandingContactActions";
import { InteriorHero,InteriorProjectAside } from '@/components/approved/InteriorLayout';
import { DrywallSearchHero } from '@/components/approved/DrywallSearchHero';
import { Section } from '@/components/marketing/Section';
import Image from '@/components/MarketingImage';
import { ConsultCTA } from '@/components/modals/ConsultCTA';
import { InstantEstimateCTA } from '@/components/estimator/InstantEstimateCTA';
import { Reveal } from '@/components/Reveal';
import { FeaturedBeforeAfterSection } from '@/components/sections/FeaturedBeforeAfterSection';
import { familyButtonClass } from '@/components/family/Button';
import { GRAIN_URL } from '@/lib/grain';
import { altForImage } from '@/shared/imageAlts';
import { cityForSlug, localAlt, subjectForService } from '@/shared/localAlt';
import { CTA_ESTIMATE,CTA_PRIMARY,CTA_SECONDARY,estimatorProjectForService } from '@/shared/ctaCopy';
import type { GalleryProject } from '@/shared/galleryData';
import type { FAQItem } from '@/shared/seoContent';
import { SITE_CONFIG } from '@/shared/siteConfig';
import { ArrowRight,ChevronRight,Phone,Star } from 'lucide-react';
import Link from 'next/link';
import { RelatedLinks } from './RelatedLinks';
import styles from './MaintenanceLanding.module.css';

interface BreadcrumbItem {
  name: string;
  href?: string;
}

interface LandingPageTemplateProps {
  paidService?: "drywall-repair" | "home-maintenance";
  /**
   * Paid-traffic page (lib/adLandingPaths.ts): keep the owner's call-first
   * hero. A paidService page is always call-first.
   */
  callFirst?: boolean;
  h1: string;
  speakableSummary: string;
  overview: string;
  breadcrumbs: BreadcrumbItem[];
  heroImageUrl?: string;
  breatherImageUrl?: string;
  processImageUrl?: string;
  manifestPath?: string;
  /** Optional planning starting point ("$15k") shown near the hero CTAs. */
  planningFrom?: string;
  /**
   * Cost-and-timeline expectation, rendered directly AFTER THE HERO: the first
   * question a visitor researches is what this costs and how long it takes, so
   * it must not sit below inclusions and process. When provided, the `timeline`
   * renders alongside it instead of in the lower planning-details block.
   */
  costGuidance?: {
    heading: string;
    paragraphs: string[];
    links?: { label: string; href: string }[];
  };
  benefits?: string[];
  inclusions?: string[];
  timeline?: string;
  processSteps?: { title: string; description: string }[];
  localNote?: string;
  /**
   * Optional long-form content sections rendered as H2 blocks (with optional H3
   * subsections and link lists). Used to expand thin area/service pages with
   * localized copy and contextual internal links.
   */
  sections?: LandingSection[];
  /**
   * Optional embedded local proof (matched testimonials + before/after
   * projects). Surfacing real, city-specific proof on landing pages is part of
   * the doorway-page mitigation (see seo-audit/doorway-page-analysis.md).
   */
  proof?: LandingProof;
  proofHeading?: string;
  /** Optional featured before/after for service hub pages. */
  featuredProject?: GalleryProject;
  /** Show contextual estimator prompt band (default true on service/area pages). */
  showEstimatePrompt?: boolean;
  faqs: FAQItem[];
  /** Visible answer-first block, using copy already on the page. */
  answerFirst?: { heading: string; paragraphs: string[] };
  related: {
    variant: 'service' | 'area' | 'city-service';
    serviceSlug?: string;
    citySlug?: string;
  };
}

export interface LandingSection {
  heading: string;
  paragraphs?: string[];
  links?: { label: string; href: string }[];
  subsections?: { heading: string; paragraphs: string[] }[];
}

export interface LandingProof {
  testimonials?: { name: string; rating: number; quote: string }[];
  projects?: {
    title: string;
    description: string;
    beforeImageUrl: string;
    afterImageUrl: string;
  }[];
}

function HeroBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-inverse-foreground/80 [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-11 md:[&_a]:min-h-0">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1.5">
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-inverse-foreground transition-colors">
                  {item.name}
                </Link>
              ) : (
                <span className={isLast ? 'text-inverse-foreground font-normal' : ''}>{item.name}</span>
              )}
              {!isLast && <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 opacity-40" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const accent = { color: 'var(--ed-accent)' } as const;
const line = { borderColor: 'var(--ed-line)' } as const;

/**
 * The landing template behind every service, area and city-service page - the
 * highest-volume SEO routes on the site, dozens of pages from one file.
 *
 * Rebuilt on the family layer. Every band keeps its content and its order (the
 * order is the sales conversation and the SEO structure - untouched), but each
 * takes the layout that suits what it holds rather than the same card grid:
 * benefits as a hairline matrix, inclusions as a split with an inset list,
 * process as the family's image panel, long-form copy on the prose measure,
 * proof as a matrix, FAQ as the parent site's split. Grounds alternate dark /
 * deep / gradient so a long page has a rhythm; there is no light band here by
 * design - these pages are dark-dominant like the rest of the site.
 */
/** Anchor id for a long-form section heading, used by the sticky index. */
function sectionId(heading: string): string {
  return 'section-' + heading.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function LandingPageTemplate({
  paidService,
  callFirst: callFirstProp = false,
  h1,
  speakableSummary,
  overview,
  breadcrumbs,
  heroImageUrl,
  breatherImageUrl,
  processImageUrl,
  manifestPath,
  planningFrom,
  costGuidance,
  benefits,
  inclusions,
  timeline,
  processSteps,
  localNote,
  sections,
  proof,
  proofHeading,
  featuredProject,
  showEstimatePrompt = false,
  faqs,
  answerFirst,
  related,
}: LandingPageTemplateProps) {
  void showEstimatePrompt;
  const eyebrow = breadcrumbs[breadcrumbs.length - 2]?.name;
  const hasProof =
    !!proof && ((proof.testimonials?.length ?? 0) > 0 || (proof.projects?.length ?? 0) > 0);
  // The two reviewed drywall pages open with DrywallSearchHero, which shows its
  // own picture and leaves the page's hero photograph unused. Where an inline
  // photograph would be that same picture, it takes the unused one instead, so
  // no picture is on the page twice.
  const drywallHeroPicture = manifestPath === '/services/drywall-repair' || manifestPath === '/services/drywall-repair/boise'
    ? '/images/handyman/punch-list-markers.webp'
    : undefined;
  const inline = (src: string | undefined) => (drywallHeroPicture && src === drywallHeroPicture ? heroImageUrl : src);
  const breatherImage = inline(breatherImageUrl ?? heroImageUrl);
  const processImage = inline(processImageUrl ?? heroImageUrl);
  // Every photograph names this page's work and place before it describes the picture.
  const altContext = { subject: subjectForService(related.serviceSlug), city: cityForSlug(related.citySlug) };
  const heroAlt = altForImage(heroImageUrl, altContext) ?? '';
  const breatherAlt = altForImage(breatherImage, altContext) ?? '';
  const processAlt = altForImage(processImage, altContext) ?? '';
  const showTimelineBelow = !!timeline && !costGuidance;
  const callFirst = callFirstProp || !!paidService;
  // Owner decision, 13 November 2026: the instant estimator is the primary
  // pricing call to action. A service page opens it on the project that prices
  // that service; an area page opens it for the visitor to choose. A service
  // with no estimator project keeps the request form as its primary.
  const estimateProject = estimatorProjectForService(related.serviceSlug);
  const estimateAvailable = related.variant === 'area' || !!estimateProject;
  const focusedDrywallHero = manifestPath === '/services/drywall-repair' || manifestPath === '/services/drywall-repair/boise';
  // Phase 3. The paid-traffic pages (callFirst) render exactly as before. On
  // every other page each photograph is shown once, and the area and
  // city-service pages drop the bands that only restated the promises already
  // in the hero, the aside and the long-form copy.
  const isArea = !callFirst && related.variant === 'area';
  const isLocal = !callFirst && related.variant !== 'service';
  const showDetailBody = callFirst || (!!inclusions && inclusions.length > 0) || !!timeline;
  const showBenefits = !!benefits && benefits.length > 0 && !isArea;
  const showNotesBand = (showTimelineBelow || !!localNote) && !isLocal;
  const showProcessPanel = !!processSteps && processSteps.length > 0;
  // Images already on the page outside the long-form block: the hero, the
  // breather band and (when the process panel renders) the process photo.
  const shownElsewhere = new Set(
    [heroImageUrl, breatherImage, showProcessPanel ? processImage : undefined].filter(Boolean),
  );
  const uniqueInline = processImage && !shownElsewhere.has(processImage) ? processImage : undefined;

  return (
    <div
      className={`flex flex-col ${paidService === 'home-maintenance' ? styles.maintenance : ''}`}
      data-ad-landing={callFirst ? '' : undefined}
    >
      {/* Approved editorial hero */}
      {focusedDrywallHero ? <DrywallSearchHero h1={h1} overview={overview} speakableSummary={speakableSummary} breadcrumbs={breadcrumbs} callFirst={callFirst} estimateProject={estimateProject} /> : <InteriorHero imageSrc={heroImageUrl} imageAlt={heroAlt} layout="split">
          <HeroBreadcrumbs items={breadcrumbs} />
          <p data-speakable="summary" className="sr-only">{speakableSummary}</p>
          {eyebrow && (
            <p className="ed-eyebrow mt-8" style={{ color: 'rgb(255 255 255 / 0.72)' }}>{eyebrow}</p>
          )}
          <h1 className="ed-display ed-statement-display text-inverse-foreground">{paidService === 'home-maintenance' ? 'Home maintenance in Boise' : h1}</h1>
          {callFirst ? <>
          {/* Paid-traffic pages (lib/adLandingPaths.ts) keep the owner's
              call-first hero exactly as set on 19 and 27 October 2026. */}
          {paidService ? <>
            <p className="mt-4 text-base">{paidService === 'drywall-repair' ? 'Have damaged drywall? Call Boise Handyman Co to discuss the repair, or send a description.' : 'Caulking, weatherproofing and the upkeep on your list. Call Boise Handyman Co to discuss what needs attention.'}</p>
            {/* data-hero-cta: the family mobile bar waits until these actions leave the screen (owner commit 74ff0c4). */}
            <div data-hero-cta="primary"><LandingContactActions formId="service-inquiry" formLabel={paidService === 'drywall-repair' ? 'Describe the Damage' : 'Send Your Maintenance List'} /></div>
          </> : <>
          {/* Call sits directly under the heading so it is in the first phone
              screen; the longer overview and estimate actions follow. */}
          <a
            href={SITE_CONFIG.phoneHref}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-[var(--color-charcoal)] px-5 text-base font-medium text-[#fbfaf6] transition-colors hover:bg-[var(--color-charcoal-press)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-charcoal)] focus-visible:ring-offset-2 sm:w-auto"
            data-testid="button-call-service-hero"
            data-hero-cta="primary"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {SITE_CONFIG.phone}
          </a>
          <div data-nosnippet="" className="mt-2 text-sm text-inverse-foreground/80">Mon to Fri 9 AM to 6 PM, Sat 9 AM to 4 PM</div>
          <p className="mt-8 max-w-[60ch] text-base md:text-lg leading-relaxed text-inverse-foreground/95">{overview}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 [&>*]:w-full sm:[&>*]:w-auto">
            {estimateAvailable ? (
              <InstantEstimateCTA project={estimateProject} trackingLocation="landing_hero">
                {CTA_ESTIMATE} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </InstantEstimateCTA>
            ) : (
              <ConsultCTA variant="brand">
                {CTA_PRIMARY} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ConsultCTA>
            )}
            {/* The family secondary (sentence case, outlined; the hero copy sits on paper), matching the primary beside it (owner, 20 November 2026). */}
            <a href="/#consult" className={familyButtonClass({ variant: 'secondary' })}>{CTA_SECONDARY}</a>
          </div>
          {planningFrom && (
            <p className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-inverse-foreground/80">
              <span className="ed-eyebrow !mb-0" style={{ color: 'rgb(255 255 255 / 0.72)' }}>Planning from</span>
              <span className="brc-display-num text-inverse-foreground text-[1.5rem] leading-none">{planningFrom}</span>
              <span className="ed-small text-inverse-foreground/70">Send photos for an upfront written quote</span>
            </p>
          )}
          </>}
          </> : <>
          {/* Every other service, city and area page: one filled primary
              ("Get an instant estimate"; "Send your list and photos" where no
              estimator project prices the service) directly under the heading,
              so it is in the first screen at every size, and the phone as a
              text link beneath it, as on the RE-10 hero. */}
          <div className="mt-6 [&>*]:w-full sm:[&>*]:w-auto">
            {estimateAvailable ? (
              <InstantEstimateCTA project={estimateProject} data-testid="button-primary-service-hero" data-hero-cta="primary" trackingLocation="landing_hero">
                {CTA_ESTIMATE}
              </InstantEstimateCTA>
            ) : (
              <ConsultCTA variant="brand" data-testid="button-primary-service-hero" data-hero-cta="primary" trackingLocation="landing_hero">
                {CTA_PRIMARY}
              </ConsultCTA>
            )}
          </div>
          <a
            href={SITE_CONFIG.phoneHref}
            className="re10-phone mt-3 text-base text-inverse-foreground"
            data-testid="link-call-service-hero"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Prefer to talk? Call {SITE_CONFIG.phone}
          </a>
          <div data-nosnippet="" className="text-sm text-inverse-foreground/80">Mon to Fri 9 AM to 6 PM, Sat 9 AM to 4 PM</div>
          <p className="mt-8 max-w-[60ch] text-base md:text-lg leading-relaxed text-inverse-foreground/95">{overview}</p>
          {planningFrom && (
            <p className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-inverse-foreground/80">
              <span className="ed-eyebrow !mb-0" style={{ color: 'rgb(255 255 255 / 0.72)' }}>Planning from</span>
              <span className="brc-display-num text-inverse-foreground text-[1.5rem] leading-none">{planningFrom}</span>
              <span className="ed-small text-inverse-foreground/70">Send photos for an upfront written quote</span>
            </p>
          )}
          </>}
        </InteriorHero>}
      {/* Three facts a visitor can check, in wording already used on this page and
          in its closing section. Paid-traffic pages keep their layout as set. */}
      {!callFirst && (
        <ul className="lx-facts" aria-label="At a glance">
          {planningFrom && (
            <li><strong>From {planningFrom}</strong><span>Planning figure. Send photos for an upfront written quote</span></li>
          )}
          <li><strong>One written price</strong><span>You approve one clear price before anything is scheduled</span></li>
          <li><strong>Quoted from photos</strong><span>Send your task list and photos, with no obligation</span></li>
        </ul>
      )}
      {/* The hero's form link lands on the form itself: its heading is the form's
          own, and the note that used to sit above it follows the form. */}
      {paidService && <section id="service-inquiry" tabIndex={-1} data-quote-anchor="" className="fr-request family-site family-handyman" style={{ '--f-accent': '#C56B4A' } as React.CSSProperties} aria-label="Send your list">
        <div className="f-section f-container">
          <div className="fr-request-grid">
            <div className="order-1 lg:order-2 lg:col-start-2 lg:row-start-1">
              <QuoteFormAnchor id="service-inquiry" />
              <div className="fr-request-card">
                <ConsultationForm
                  initialProjectType={paidService}
                  heading={paidService === 'drywall-repair' ? 'Tell us about the drywall repair' : 'What is on your maintenance list?'}
                />
              </div>
            </div>
            <div className="fr-request-copy order-2 lg:order-1 lg:col-start-1 lg:row-start-1">
              <p className="f-eyebrow">ONE WRITTEN PRICE</p>
              <h2>Send the list.<br /><em style={{ color: 'var(--f-accent)' }}>Get a quote.</em></h2>
              <p>Tell us what needs attention and where the work is located. Photos are optional. Our team will review scope, scheduling and an estimate with you.</p>
              <p>You approve one clear price before anything is scheduled. If the job reveals something unexpected, we stop and agree the change first.</p>
            </div>
          </div>
        </div>
      </section>}
      {answerFirst && (
        <Section surface="bone" spacing="lg">
          <div className="ed-shell max-w-3xl">
            <h2 className="ed-h2 ed-statement">{answerFirst.heading}</h2>
            {answerFirst.paragraphs.map((paragraph, i) => (
              <p key={paragraph} className={i === 0 ? "ed-lede mt-6" : "ed-body mt-5 max-w-[62ch]"}>{paragraph}</p>
            ))}
          </div>
        </Section>
      )}
{showDetailBody&&<div className="interior-detail-body"><div><p className="interior-eyebrow">A CLEAR SCOPE</p><h2>What’s included</h2>{inclusions&&inclusions.length>0&&<ul className="interior-scope-list">{inclusions.map((item,i)=><li key={item}><span>{String(i+1).padStart(2,'0')}</span>{item}</li>)}</ul>}</div><InteriorProjectAside>{timeline&&!costGuidance&&!showNotesBand&&<p className="ed-body mt-6">{timeline}</p>}</InteriorProjectAside></div>}

      {/* ─── Cost and timeline expectation ───
          Cost guidance follows the concise scope and estimate sidebar. */}
      {costGuidance && (
        <Section surface="dark" spacing="xl">
          <div className="ed-shell">
            <div className="ed-split ed-split-narrow">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Reveal>
                  <p className="ed-eyebrow">Cost and timeline</p>
                  <h2 className="ed-h2 ed-statement">{costGuidance.heading}</h2>
                  {timeline && (
                    <div className="ed-inset mt-10">
                      <p className="ed-eyebrow ed-eyebrow-accent">Typical timeline</p>
                      <p className="ed-body">{timeline}</p>
                    </div>
                  )}
                </Reveal>
              </div>
              <Reveal delay={60}>
                {costGuidance.paragraphs.map((p, i) => (
                  <p key={i} className={i === 0 ? 'ed-lede' : 'ed-body mt-5'}><ReadingCopy text={p} /></p>
                ))}
                {costGuidance.links && costGuidance.links.length > 0 && (
                  <ul className="mt-8 flex list-none flex-wrap gap-x-8 gap-y-3 p-0">
                    {costGuidance.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className="ed-link ed-link-accent">
                          {link.label}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </div>
          </div>
        </Section>
      )}

      {/* ─── Benefits: a hairline matrix, not a card grid ─── */}
      {showBenefits && (
        <Section surface="bone" spacing="xl" edge>
          <div className="ed-shell">
            <Reveal>
              <p className="ed-eyebrow">Why choose us</p>
              <h2 className="ed-h2 ed-statement-wide">
                Why homeowners <em className="not-italic" style={accent}>choose us</em>
              </h2>
            </Reveal>
            <Reveal delay={60}>
              <ul
                className="ed-matrix lx-benefits mt-[clamp(40px,5vw,72px)] list-none p-0"
                style={{ ['--ed-cols' as string]: benefits.length === 4 ? 4 : Math.min(benefits.length, 3), ['--ed-cell-h' as string]: '0' }}
              >
                {/* Each benefit is one sentence and renders whole. Splitting it at a
                    comma or after four words cut titles mid-phrase. (BRC-32, BCONC-06, BHC-12) */}
                {benefits.map((item, i) => (
                  <li key={item} className="flex flex-col">
                    <span className="ed-small" style={accent}>{String(i + 1).padStart(2, '0')}</span>
                    <p className="ed-h4 mt-5 text-pretty">{item}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Section>
      )}

      {/* ─── Full-bleed image breather ─── */}
      {breatherImage && (
        <section className="relative h-[clamp(220px,28vw,360px)] overflow-hidden" aria-hidden={breatherAlt ? undefined : true}>
          <Image src={breatherImage} alt={breatherAlt} fill sizes="100vw" className="object-cover img-brand-grade" />
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: GRAIN_URL, backgroundRepeat: 'repeat', opacity: 0.03 }} />
        </section>
      )}

      {/* ─── Inclusions: split, list in an inset panel ─── */}


      {/* ─── Featured before/after (service hub) ─── */}
      {featuredProject && <FeaturedBeforeAfterSection project={featuredProject} />}

      {/* ─── Process: the family's image panel, timeline leading ─── */}
      {showProcessPanel && (
        <Section surface="deep" spacing="none" edge className="p-0">
          <div className="ed-panel ed-panel-reverse">
            <div className="ed-panel-media">
              {processImage && (
                <Image src={processImage} alt={processAlt} fill className="object-cover img-brand-grade" sizes="(max-width: 820px) 100vw, 43vw" />
              )}
              <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: GRAIN_URL, backgroundRepeat: 'repeat', opacity: 0.03 }} />
            </div>
            <div className="ed-panel-body">
              <Reveal>
                <p className="ed-eyebrow">How it works</p>
                <h2 className="ed-h2-sm ed-statement">
                  Our <em className="not-italic" style={accent}>process,</em> step by step
                </h2>
              </Reveal>
              <div
                className="ed-steps lx-steps mt-[clamp(32px,4vw,56px)]"
                role="group"
                aria-label="Project steps"
                tabIndex={0}
              >
                {processSteps.map((step, i) => (
                  <Reveal key={step.title} delay={Math.min(i, 5) * 60}>
                    <div className="ed-step">
                      <span className="ed-step-n">{String(i + 1).padStart(2, '0')}</span>
                      <div>
                        <h3 className="ed-h4">{step.title}</h3>
                        <p className="ed-body mt-2 text-[0.875rem]">{step.description}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* ─── Timeline & local notes ───
          The timeline renders up in the cost section when costGuidance hoisted
          it; showing it twice would be noise. */}
      {showNotesBand && (
        <Section surface="dark" spacing="lg" edge>
          <div className="ed-shell">
            {showTimelineBelow && localNote ? (
              <div className="grid gap-[var(--ed-gutter)] lg:grid-cols-2">
                <Reveal>
                  <div className="ed-inset h-full">
                    <p className="ed-eyebrow ed-eyebrow-accent">Planning details</p>
                    <h3 className="ed-h3">Typical timeline</h3>
                    <p className="ed-body mt-4">{timeline}</p>
                  </div>
                </Reveal>
                <Reveal delay={90}>
                  <div className="ed-inset h-full">
                    <p className="ed-eyebrow ed-eyebrow-accent">Local details</p>
                    <h3 className="ed-h3">Local notes</h3>
                    <p className="ed-body mt-4">{localNote}</p>
                  </div>
                </Reveal>
              </div>
            ) : (
              /* One note on its own used to sit in a small box on the left of
                 an otherwise empty band. It is now a split: the heading holds
                 the left column, the note reads as a lede on the right. */
              <div className="ed-split ed-split-narrow">
                <Reveal>
                  <p className="ed-eyebrow ed-eyebrow-accent">{showTimelineBelow ? 'Planning details' : 'Local details'}</p>
                  <h2 className="ed-h2 ed-statement">
                    {showTimelineBelow ? (<>Typical <em className="not-italic" style={accent}>timeline</em></>) : (<>Local <em className="not-italic" style={accent}>notes</em></>)}
                  </h2>
                </Reveal>
                <Reveal delay={60}>
                  <p className="ed-lede">{showTimelineBelow ? timeline : localNote}</p>
                </Reveal>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* ─── Long-form content sections: the prose measure ─── */}
      {sections && sections.length > 0 && (
        <Section surface="dark" spacing="xl" edge>
          <div className="ed-shell">
            <div className="mx-auto grid max-w-3xl gap-10" data-reviewed-search-guide={focusedDrywallHero ? '' : undefined}>
              {/* Keep the guide index above centered copy at every width. */}
              <aside aria-label="In this guide" data-reading-index="">
                <Reveal>
                  <p className="ed-eyebrow">In this guide</p>
                  <ol className="m-0 list-none border-t p-0" style={line}>
                    {sections.map((section, i) => (
                      <li key={section.heading} className="border-b" style={line}>
                        <a
                          href={`#${sectionId(section.heading)}`}
                          className="flex min-h-11 items-baseline gap-4 py-3 text-[0.9375rem] leading-snug transition-colors hover:[color:var(--ed-accent)] focus-visible:[color:var(--ed-accent)]"
                        >
                          <span className="ed-small shrink-0" style={accent}>{String(i + 1).padStart(2, '0')}</span>
                          <span>{section.heading}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </Reveal>
              </aside>
              <div className="reading-topics reading-planning">
                <ExpandDetailsOnAnchor label="Project details" />
                {sections.map((section, i) => {
                  // Mid-guide photography for mobile scroll rhythm: after the first
                  // long-form block, and again near the midpoint on longer pages.
                  // An inline photo appears only when it is one the page has not
                  // already shown (one use per image), paid-traffic pages included:
                  // they used to repeat the breather and process photos here.
                  const showInlinePhoto = !!uniqueInline && i === 0;
                  const inlineSrc = uniqueInline;
                  const inlineAlt = processAlt;
                  // Area and city pages keep running text in the body sans; the
                  // serif lede is for service pages and the paid landings.
                  const ledeFirst = i === 0 && !costGuidance && !isLocal;
                  return (
                    <div key={section.heading}>
                      <Reveal delay={Math.min(i, 4) * 60}>
                        <details
                          className="guide-section-details reading-topic"
                          open={sections.length === 1 || callFirst || /\b(costs?|pricing|permits?|safety|warnings?|emergency|hazards?)\b/i.test(section.heading)}
                        >
                          <summary className="guide-section-summary"><h2 id={sectionId(section.heading)} className="ed-h2-sm ed-statement-wide scroll-mt-28">{section.heading}</h2></summary>
                          <div className="reading-copy">
                            {section.paragraphs?.map((p, j) => (
                                <p key={j} className={ledeFirst && j === 0 ? 'ed-lede mt-6 max-w-[52ch]' : j === 0 ? 'ed-body mt-6 max-w-[62ch]' : 'ed-body mt-4 max-w-[62ch]'}>{p}</p>
                              ))}
                            {section.subsections?.map((sub) => (
                              <div key={sub.heading} className="mt-8 border-t pt-6" style={line}>
                                <h3 className="ed-h4">{sub.heading}</h3>
                                {sub.paragraphs.map((p, k) => (
                                  <p key={k} className="ed-body mt-3 max-w-[62ch]">{p}</p>
                                ))}
                              </div>
                            ))}
                            {section.links && section.links.length > 0 && (
                              <ul className="ed-rule-list mt-8">
                                {section.links.map((link) => (
                                  <li key={link.href}>
                                    <Link href={link.href} className="ed-rule-link">
                                      {link.label}
                                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </details>
                      </Reveal>
                      {showInlinePhoto && inlineSrc && (
                        <figure className="mt-10 not-prose">
                          <div className="relative aspect-[16/10] overflow-hidden" style={{ border: '1px solid var(--ed-line)' }}>
                            <Image
                              src={inlineSrc}
                              alt={inlineAlt}
                              fill
                              sizes="(max-width: 768px) 100vw, 720px"
                              className="object-cover img-brand-grade"
                            />
                          </div>
                        </figure>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* ─── Local proof (matched testimonials + projects) ─── */}
      {hasProof && (
        <Section surface="deep" spacing="xl" edge>
          <div className="ed-shell">
            <Reveal>
              <p className="ed-eyebrow">Repair details</p>
              <h2 className="ed-h2 ed-statement-wide">
                {proofHeading ?? (<>Local <em className="not-italic" style={accent}>repair details</em></>)}
              </h2>
            </Reveal>

            {proof?.projects && proof.projects.length > 0 && (
              <div className="mt-[clamp(40px,5vw,72px)] grid gap-6 sm:grid-cols-2">
                {proof.projects.map((project) => (
                  <Reveal key={project.title}>
                    <article className="flex h-full flex-col" style={{ border: '1px solid var(--ed-line)' }}>
                      <div className="grid grid-cols-2">
                        <div className="relative aspect-[4/3]">
                          <Image src={project.beforeImageUrl} alt={altForImage(project.beforeImageUrl, altContext) ?? localAlt(project.title, altContext)} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
                        </div>
                        <div className="relative aspect-[4/3]">
                          <Image src={project.afterImageUrl} alt={altForImage(project.afterImageUrl, altContext) ?? localAlt(project.title, altContext)} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
                        </div>
                      </div>
                      <div className="p-6">
                        <h3 className="ed-h4">{project.title}</h3>
                        <p className="ed-body mt-2 text-[0.875rem]">{project.description}</p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}

            {proof?.testimonials && proof.testimonials.length > 0 && (
              <div
                className="ed-matrix mt-[clamp(32px,4vw,56px)]"
                style={{ ['--ed-cols' as string]: Math.min(proof.testimonials.length, 2), ['--ed-cell-h' as string]: '0' }}
              >
                {proof.testimonials.map((t) => (
                  <figure key={t.name} className="m-0">
                    <div className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: Math.round(t.rating) }).map((_, i) => (
                        <Star key={i} className="h-4 w-4" style={{ fill: 'var(--ed-accent)', color: 'var(--ed-accent)' }} aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote className="ed-body mt-4 text-[0.9375rem]">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="ed-h4 mt-4 text-[1rem]">{t.name}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </Section>
      )}


      {/* ─── FAQ: the parent site's split ─── */}
      <Section surface="bone" spacing="xl" edge>
        <div className="ed-shell">
          <div className="ed-split ed-split-narrow">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="ed-eyebrow">Common questions</p>
              <h2 className="ed-h2 ed-statement">
                Frequently asked <em className="not-italic" style={accent}>questions</em>
              </h2>
            </div>
            {/* Native disclosure: every answer stays in the HTML for search and
                assistive technology, and one question is open at a time. */}
            <div className="lx-faq w-full border-t" style={line}>
              {faqs.map((faq) => (
                <details key={faq.question} name="landing-faq" className="border-b" style={line}>
                  <summary><h3 className="ed-h4 text-left">{faq.question}</h3></summary>
                  <p className="ed-body text-[0.9375rem]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ─── Related links & posts ─── */}
      <Section surface="deep" spacing="lg" edge>
        <div className="ed-shell">
          <RelatedLinks {...related} manifestPath={manifestPath} pageImages={[heroImageUrl, breatherImage, processImage, drywallHeroPicture]} exclude={(sections ?? []).flatMap((section) => section.links?.map((link) => link.href) ?? [])} />
        </div>
      </Section>

      {/* ─── Bottom CTA: a statement on the gradient ground ─── */}
      <Section surface="gradient" spacing="xl" edge>
        <div className="ed-shell">
          <div className="ed-split ed-split-center">
            <Reveal>
              <p className="ed-eyebrow ed-eyebrow-accent">Start your project</p>
              <h2 className="ed-h2 ed-statement">
                Ready to <em className="not-italic" style={accent}>begin?</em>
              </h2>
            </Reveal>
            <Reveal delay={60}>
              {estimateAvailable ? <>
                <p className="ed-lede">See a preliminary price range online, or send your task list and photos.</p>
                <p className="ed-body mt-3">Get an upfront quote and arrange a handyman visit, with no obligation.</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 [&>*]:w-full sm:[&>*]:w-auto">
                  <InstantEstimateCTA project={estimateProject} trackingLocation="landing_closing" tone="dark" />
                  <ConsultCTA variant="outline" tone="dark">{CTA_PRIMARY}</ConsultCTA>
                </div>
              </> : <>
                <p className="ed-lede">Send your task list and photos.</p>
                <p className="ed-body mt-3">Get an upfront quote and arrange a handyman visit, with no obligation.</p>
                <div className="mt-8"><ConsultCTA variant="brand" tone="dark">{CTA_PRIMARY}</ConsultCTA></div>
              </>}
            </Reveal>
          </div>
        </div>
      </Section>
    </div>
  );
}
