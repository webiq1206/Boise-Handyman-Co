import type {Metadata} from 'next';
import {ESTIMATOR_BRAND as brand} from './p5/brand.ts';

/** Branded sharing previews are the owner's preference. Product/article schema
 * retains its real subject image. Neither favicon nor preview display is guaranteed. */
export const BRAND_PAGE_IMAGE=`https://${brand.domain}/brand/page-preview.png`;
export const BRAND_SEARCH_ICON=`https://${brand.domain}/brand/search-icon-96.png`;
type Copy={title:string;description:string};
const COPY:Record<string,Record<string,Copy>>={
 construction:{
  '/':{title:'Custom Home Builder in Boise, ID',description:'Build a custom or semi-custom home in Boise and the Treasure Valley. Explore design-build services, build-on-your-lot options and clear project budgets.'},
  '/services':{title:'Home Building & Design-Build Services',description:'Explore custom homes, semi-custom homes, additions and build-on-your-lot services across Boise and the Treasure Valley. Plan your project with our team.'},
  '/about':{title:'About Our Boise Home Building Team',description:'Learn how Boise Construction Co plans and manages Treasure Valley home builds, from lot evaluation and design through permits, construction and handover.'},
  '/contact':{title:'Contact a Boise Home Builder',description:'Discuss your new home, building lot or addition with Boise Construction Co. Call our team or request project guidance for Boise and the Treasure Valley.'},
  '/resources':{title:'Home Building Worksheets & Guides',description:'Download home-building budget worksheets and lot evaluation checklists. Compare Ada and Canyon County permit steps before planning your Idaho build.'},
  '/blog':{title:'Idaho Home Building Advice & Guides',description:'Read practical Idaho home-building guides on budgets, land, permits, design choices and construction timelines from the Boise Construction Co team.'}},
 remodeling:{
  '/':{title:'Remodeling Contractor in Boise, ID',description:'Plan a kitchen, bathroom or whole-home remodel in Boise and the Treasure Valley. Explore design-build services, project scopes and budget guidance.'},
  '/services':{title:'Kitchen, Bath & Home Remodeling',description:'Explore kitchen, bathroom and whole-home remodeling, additions and ADUs in Boise and the Treasure Valley. See the scope of our design-build services.'},
  '/about':{title:'About Our Boise Remodeling Team',description:'Learn how Boise Remodeling Co plans and manages Treasure Valley renovations, including project scopes, design decisions, communication and construction.'},
  '/contact':{title:'Contact Our Boise Remodeling Team',description:'Discuss your kitchen, bathroom or whole-home renovation with Boise Remodeling Co. Call our team or request a consultation for your Treasure Valley project.'}},
 handyman:{
  "/services/plumbing-repairs":{title:"Minor Plumbing Repairs in Boise",description:"Describe the fixture, where it leaks and when the problem started. Find out which minor plumbing repairs fit a Boise handyman visit and request a quote."},
  "/services/carpentry-trim-repair":{title:"Door & Trim Repair in Boise",description:"Need help with a sticking door, damaged baseboard or loose trim in Boise? See which carpentry repairs fit your project and request a written quote."},
  "/areas/caldwell":{title:"Handyman Services in Caldwell, ID",description:"Group drywall patches, trim repairs and small installations in Caldwell into one list. Share photos and room details to request a written quote."},
  "/areas/nampa":{title:"Handyman Services in Nampa, ID",description:"Plan a handyman visit in Nampa for drywall, doors, trim and other home repairs. Send your list and photos to get a written scope before scheduling."},
  "/blog/drywall-repair-cost-boise":{title:"Boise Drywall Repair Costs (2026)",description:"Review Boise drywall repair costs for holes, cracks, texture matching and paint. Learn what affects the price and how to describe your repair for a quote."},
  "/blog/what-small-home-repairs-cost-boise":{title:"Small Home Repair Costs in Boise",description:"Small home repair costs in Boise: budgets for drywall, doors, fixtures and maintenance. Plan your list and understand labor, materials and visit costs."},
  // The homepage's only title and description source; app/page.tsx sets neither.
  '/':{title:'Boise Handyman Services | RE-10 Repairs & Maintenance',description:'Boise handyman for RE-10 inspection repairs and home maintenance across Ada and Canyon County. No trip fee and one written price before any work starts.'},
  // SEO audit HM-T10: the hub leads with "handyman services Boise".
  '/services':{title:'Handyman Services in Boise, ID',description:'Handyman services in Boise: drywall, painting, minor plumbing and electrical, carpentry, mounting and upkeep. See what we fix and get an instant estimate.'},
  '/about':{title:'About Our Boise Handyman Team',description:'Learn how Boise Handyman Co handles Treasure Valley home repairs and installations, with clear project scopes, scheduling and attention to small jobs.'},
  '/contact':{title:'Contact a Boise Handyman',description:'Contact Boise Handyman Co about your repair list, installation or maintenance project. Call our team or send your scope for a Treasure Valley estimate.'}},
 cabinet:{
  '/':{title:'Kitchen Cabinets & Vanities in Boise',description:'Explore kitchen cabinets, bathroom vanities and built-in storage for Boise and the Treasure Valley. Review finishes, design options and installation.'},
  '/about':{title:'About Our Boise Cabinet Team',description:'Learn how Boise Cabinet Co helps Treasure Valley homeowners and contractors with cabinet layouts, finish selections, supply and installation planning.'},
  '/contact':{title:'Contact Our Boise Cabinet Team',description:'Discuss cabinet layouts, finishes, supply or installation with Boise Cabinet Co. Call our team or request help with your Treasure Valley cabinet project.'},
  '/resources':{title:'Cabinet Planning Worksheets & Guides',description:'Plan your cabinetry with budget worksheets, kitchen and bath checklists, and local permit guidance from Boise Cabinet Co in Idaho’s Treasure Valley.'}},
 p5:{
  '/':{title:'Boise Home Construction, Remodeling & Repairs',description:'Find the P5 Home Co team for new construction, remodeling, home repairs or cabinets in Boise and the Treasure Valley. Compare services and plan your project.'},
  '/quote':{title:'Get a Home Project Estimate in Boise',description:'Describe your remodel, new home, cabinet or repair project and attach plans or a scope. Start your Treasure Valley estimate with the right P5 Home Co team.'},
  '/sitemap':{title:'P5 Home Co Pages & Company Directory',description:'Find P5 Home Co pages, project estimate forms and links to our Boise construction, remodeling, handyman and cabinet companies in Idaho’s Treasure Valley.'}}
};
function titleText(meta:Metadata):string{
 const value=meta.title;
 return typeof value==='string'?value:value&&'absolute' in value?value.absolute||brand.name:value&&'default' in value?value.default||brand.name:brand.name;
}
const TITLE_LIMIT=60;
const DESCRIPTION_LIMIT=155;
const BRAND_SUFFIX=` | ${brand.name}`;
function trimAtWord(text:string,max:number):string{
 const clean=text.replace(/\s+/g,' ').trim();
 if(clean.length<=max)return clean;
 const slice=clean.slice(0,max+1);
 const space=slice.lastIndexOf(' ');
 const cut=(space>=Math.min(24,Math.max(8,max-8))?slice.slice(0,space):clean.slice(0,max)).replace(/[\s|,;:-]+$/,'');
 return cut||clean.slice(0,max).trim();
}
const PROTECTED_CLAIM=/\$\s?\d[\d,]*(?:\.\d+)?|written quote first|RE-10|guarante|upfront quotes?|one written price|one-trip|one trip|one visit|locally owned|free quotes?|workmanship|same-week|photo quotes?|satisfaction/gi;
function protectedClaims(text:string):string[]{
 return Array.from(text.matchAll(PROTECTED_CLAIM),match=>match[0].toLowerCase());
}
function dropsProtectedClaim(source:string,fitted:string):boolean{
 const left=protectedClaims(fitted);
 for(const claim of protectedClaims(source)){
  const index=left.indexOf(claim);
  if(index<0)return true;
  left.splice(index,1);
 }
 return false;
}
function fitAbsoluteTitle(title:string):string{
 const fitted=trimAtWord(title,TITLE_LIMIT);
 return dropsProtectedClaim(title,fitted)?title:fitted;
}
function fitDescriptionText(description:string):string{
 const clean=description.replace(/\s+/g,' ').trim();
 if(clean.length<=DESCRIPTION_LIMIT)return clean;
 const window=clean.slice(0,DESCRIPTION_LIMIT+1);
 const sentence=Math.max(window.lastIndexOf('. '),window.lastIndexOf('! '),window.lastIndexOf('? '));
 const fitted=sentence>=70?clean.slice(0,sentence+1).trim():trimAtWord(clean,DESCRIPTION_LIMIT);
 return dropsProtectedClaim(clean,fitted)?clean:fitted;
}
/** Homepage title is already a complete document title (Priya, Week-1 RE-10).
 * Appending ` | Boise Handyman Co` would make 73 characters and fail the 60-character fit. */
function overrideDocumentTitle(overrideTitle:string,path:string):string{
 const authored=overrideTitle.replace(/\s+/g,' ').trim();
 if(brand.id==='handyman'&&path==='/'&&authored.length<=TITLE_LIMIT)return authored;
 return `${authored}${BRAND_SUFFIX}`;
}
function resolveDocumentTitle(meta:Metadata,overrideTitle?:string,path=''):{document:Metadata['title'];plain:string}{
 if(overrideTitle){
  const plain=fitAbsoluteTitle(overrideDocumentTitle(overrideTitle,path));
  return {document:{absolute:plain},plain};
 }
 const original=titleText(meta);
 if(typeof meta.title==='string'){
  const alreadyBranded=original.includes(brand.name);
  const plain=alreadyBranded?original:`${original}${BRAND_SUFFIX}`;
  if(plain.length<=TITLE_LIMIT)return {document:meta.title,plain};
  if(alreadyBranded){
   const fitted=fitAbsoluteTitle(original);
   return {document:fitted,plain:fitted};
  }
  const topic=trimAtWord(original,TITLE_LIMIT-BRAND_SUFFIX.length);
  const fittedPlain=`${topic}${BRAND_SUFFIX}`;
  if(dropsProtectedClaim(original,topic)||dropsProtectedClaim(`${original}${BRAND_SUFFIX}`,fittedPlain)){
   return {document:meta.title,plain:`${original}${BRAND_SUFFIX}`};
  }
  return {document:topic,plain:fittedPlain};
 }
 const plain=original.includes(brand.name)?fitAbsoluteTitle(original):fitAbsoluteTitle(`${original}${BRAND_SUFFIX}`);
 return {document:meta.title,plain};
}
/** The plain title before any fitting: what the page asked to ship. */
function requestedTitle(meta:Metadata,overrideTitle?:string,path=''):string{
 if(overrideTitle)return overrideDocumentTitle(overrideTitle,path);
 const original=titleText(meta).replace(/\s+/g,' ').trim();
 return original.includes(brand.name)?original:`${original}${BRAND_SUFFIX}`;
}
/** A phone number in a search snippet: (208) 477-1169, 208-477-1169, 208.477.1169. */
const PHONE_IN_TEXT=/\(?\b\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}\b/;
/**
 * Content rules for a meta description: no phone number (it belongs next to
 * the page's actions, not in the snippet) and no exclamation mark. Generated
 * descriptions used to end "Call (208) 477-1169 to book a visit!" on 42 pages.
 */
export function descriptionContentIssues(description:string|undefined):string[]{
 if(!description)return [];
 const issues:string[]=[];
 if(PHONE_IN_TEXT.test(description))issues.push(`description carries a phone number: "${description}"`);
 if(description.includes('!'))issues.push(`description carries an exclamation mark: "${description}"`);
 return issues;
}
/**
 * Every title or description this fitter would have to cut. A cut lands
 * mid-phrase ("How to Hire a Handyman in the Treasure"), so a page that needs
 * one is a content defect to fix by hand, not something to trim silently.
 */
export function metadataFitIssues(meta:Metadata,routeHint?:string):string[]{
 if(routeHint==='__layout__')return [];
 const override=COPY[brand.id]?.[pagePath(meta,routeHint)];
 const issues:string[]=[];
 if(typeof meta.title==='string'||override?.title||(meta.title&&typeof meta.title==='object'&&'absolute' in meta.title)){
  const title=requestedTitle(meta,override?.title,pagePath(meta,routeHint));
  if(title.length>TITLE_LIMIT)issues.push(`title is ${title.length} characters (limit ${TITLE_LIMIT}): "${title}"`);
 }
 const rawDescription=override?.description||(typeof meta.description==='string'?meta.description:undefined);
 const description=rawDescription?.replace(/\s+/g,' ').trim();
 if(description&&description.length>DESCRIPTION_LIMIT)issues.push(`description is ${description.length} characters (limit ${DESCRIPTION_LIMIT}): "${description}"`);
 issues.push(...descriptionContentIssues(description));
 return issues;
}
/** Production builds (and the prebuild verifier) refuse to cut metadata. */
function strictMetadataFit():boolean{
 return process.env.NEXT_PHASE==='phase-production-build'||process.env.BRAND_METADATA_STRICT==='1';
}
function pagePath(meta:Metadata,hint?:string):string{
 const canonical=meta.alternates?.canonical;
 const value=typeof canonical==='string'?canonical:canonical instanceof URL?canonical.toString():canonical&&typeof canonical==='object'&&'url' in canonical?String(canonical.url):'';
 if(value){try{return new URL(value,`https://${brand.domain}`).pathname.replace(/\/$/,'')||'/';}catch{}}
 return hint&&!hint.includes('[')&&hint!=='__layout__'?(hint.replace(/\/$/,'')||'/'):'';
}
export function withBrandPageMetadata(meta:Metadata,routeHint?:string):Metadata{
 if(strictMetadataFit()){
  const issues=metadataFitIssues(meta,routeHint);
  if(issues.length){
   const where=pagePath(meta,routeHint)||routeHint||'(unknown route)';
   throw new Error(`[metadata-fit] ${where}: ${issues.join('; ')}. Rewrite it by hand: the fitter no longer cuts mid-phrase, and descriptions carry no phone number or exclamation mark.`);
  }
 }
 const path=routeHint==='__layout__'?'':pagePath(meta,routeHint);
 const override=routeHint==='__layout__'?undefined:COPY[brand.id]?.[path];
 const resolved=resolveDocumentTitle(meta,override?.title,path);
 const title=resolved.plain;
 const rawDescription=override?.description||(typeof meta.description==='string'?meta.description:undefined);
 const description=rawDescription?fitDescriptionText(rawDescription):undefined;
 // Keep preview cards on the public page URL even for campaign and calculator variants.
 const stablePath=routeHint==="__layout__"?"":pagePath(meta,routeHint);
 const shareUrl=stablePath.startsWith("/")&&!stablePath.startsWith("//")&&!/[?#\\[\]]/.test(stablePath)
   ?new URL(stablePath, "https://"+brand.domain).href:undefined;
 const image={url:BRAND_PAGE_IMAGE,width:1200,height:630,alt:`${brand.name} brand seal`};
 const originUrl='https://'+brand.domain+'/';
 const icons:Metadata['icons']=routeHint==='__layout__'?{
  icon:[
   {url:BRAND_SEARCH_ICON+'?v=p5-white-1',sizes:'96x96',type:'image/png'},
   {url:originUrl+'favicon-16.png?v=p5-white-1',sizes:'16x16',type:'image/png'},
   {url:originUrl+'favicon-32.png?v=p5-white-1',sizes:'32x32',type:'image/png'},
   {url:originUrl+'favicon.svg?v=p5-white-1',sizes:'any',type:'image/svg+xml'},
  ],
  apple:[{url:originUrl+'brand/search-icon-180.png?v=p5-white-1',sizes:'180x180',type:'image/png'}],
  shortcut:originUrl+'favicon.ico?v=p5-white-1',
 }:meta.icons;
 return {
  ...meta,
  title:resolved.document,
  ...(description?{description}:{}),
  ...(icons?{icons}:{}),
  openGraph:{...meta.openGraph,...(shareUrl?{url:shareUrl}:{}),title,description,siteName:brand.name,images:[image]},
  twitter:{...meta.twitter,card:'summary_large_image',title,description,images:[BRAND_PAGE_IMAGE]},
 } as Metadata;
}
