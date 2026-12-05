/**
 * Brand-owned. What this site adds to the document estimator customer emails.
 * The shared estimateEmail.ts and intakeEmail.ts read it; the type must match p5-home-co lib/p5/brandEmail.ts.
 */
export interface BrandEmailBlock {html:string;text:string}
export interface BrandEmail {
  greeting?:(firstName:string)=>string;
  estimateAction?:(input:{link:string;accent:string})=>BrandEmailBlock|null;
  estimatePostscript?:(input:{color:string})=>BrandEmailBlock|null;
  requestSchedule?:(input:{accent:string})=>BrandEmailBlock|null;
}

export const BRAND_EMAIL:BrandEmail={};
