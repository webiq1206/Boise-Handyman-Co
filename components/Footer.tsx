import { ContractorCredential } from "@/components/ContractorCredential";
import { PrivacyChoicesButton } from "@/components/PrivacyChoicesButton";
import { SiteFooter } from "@/components/family/SiteFooter";

/**
 * Boise Handyman Co footer: the shared family SiteFooter, set up by
 * lib/familyBrand.ts. Everything this site's footer carried is there: every
 * service, the pillar guides, the guides and downloads hubs, the blog, about,
 * why choose us, how we work, RE-10 repairs and contact, every service area,
 * the phone, text and email, Save our contact, the public NAP line
 * (PUBLIC_NAP_LINE) with hours, the DBA disclosure, the legal links and P5 Home
 * Co's Facebook page and Google Business Profile (labelled for the parent, never
 * this brand; owner decision A, 1 November 2026), plus the P5 Home Co family row.
 *
 * The registration line rides the brand column (SiteFooter brandExtra) because
 * the shared config has no slot for it: this site's ContractorCredential rather
 * than the shared one-link line, so the number stays outside the DOPL link
 * (tests/p5-contractor-registration.test.ts). It names the holder first,
 * "P5 Home Co LLC, Idaho Registered Contractor #8381215", the one line every
 * family footer uses (owner, 20 November 2026; SEO audit XS-05).
 */
export function Footer() {
  return (
    <SiteFooter
      hideRegistration
      brandExtra={
        <>
          <p className="fam-footer-credential">
            <ContractorCredential showHolder linkClassName="fam-footer-credential-link" />
          </p>
          <p className="fam-footer-credential">
            <PrivacyChoicesButton className="fam-footer-credential-link underline underline-offset-2 cursor-pointer bg-transparent border-0 p-0 text-left" />
          </p>
        </>
      }
    />
  );
}
