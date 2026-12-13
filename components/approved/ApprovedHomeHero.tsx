import ProjectStudio from "@/components/studio/ProjectStudio";
import planningPage from "@/components/studio/handyman.json";
import ProjectCover, { ProjectPlanner } from "@/components/ProjectCover";
import type { CSSProperties, ReactNode } from 'react';
import { ProofStrip } from '@/components/family/ProofStrip';
import { CONTRACTOR_REGISTRATION } from '@/components/ContractorCredential';
import { brands } from './family-content';

/** Keeps the approved family palette on the server so the hero is not inside a client component. */
export function ApprovedFamilyFrame({ children }: { children: ReactNode }) {
  const accent = brands.handyman.accent;
  return (
    <div className="family-site family-handyman" style={{ '--f-accent': accent } as CSSProperties}>
      {children}
    </div>
  );
}

export function ApprovedHomeHero({heroClassName}: {heroClassName?: string} = {}) {
  const b = brands.handyman;
  return (
    <>
      <div className={heroClassName}><ProjectCover brand="handyman" /></div>
      <ProjectStudio page={planningPage} />
      <details className="p5-extra">
        <summary>Handyman services, estimates and credentials</summary>
      {/* The three facts this hero already published: written quote, no trip fee, registration. */}
      <ProofStrip
        items={[
          { label: 'Pricing', text: b.proof[0] },
          { label: 'Travel', text: b.proof[1] },
          { label: 'Registered', text: CONTRACTOR_REGISTRATION },
        ]}
      />
      <ProjectPlanner brand="handyman" />
      </details>
    </>
  );
}
