import {sitePricing} from "@/lib/p5/pricingReleaseClient";
import {NET_POLICY_VERSION} from "@/lib/p5/netPricingPolicy";
import {estimatorModelConfiguration} from '@/lib/p5/modelPolicy';
import {ESTIMATOR_VERSION,estimatorRelease} from '@/lib/p5/version';
import {scopeModelSetting} from '@/lib/p5/extraction';
import {readLearnedLines} from '@/lib/p5/learnedBook';
import {query} from '@/lib/p5/database';
export const runtime='nodejs';
export const dynamic='force-dynamic';
/** The release in scope. Identity comes from sitePricing. A release that is not published is stale and carries no price. */
async function policySummary(){
  try{
    const [row]=await query("SELECT version,updated_at,payload FROM p5_estimator_policy WHERE id='current'");
    if(!row)return {present:false};
    const payload=row.payload||{};
    return {present:true,version:row.version,updatedAt:row.updated_at,planningRates:Array.isArray(payload.planningCatalog?.rates)?payload.planningCatalog.rates.length:0,planningVersion:payload.planningCatalog?.version||null,costBooks:(payload.costBooks||[]).map((book:{service?:string;mode?:string;rules?:unknown[]})=>`${book.service}:${book.mode||'rules'}:${Array.isArray(book.rules)?book.rules.length:0}`)};
  }catch{return {present:null};}
}
export async function GET(){
  const pricing=await sitePricing();
  const live=pricing.source==='fetched'||pricing.source==='published';
  if(!live)console.error('[pricing-release] stale. Call for pricing. source='+pricing.source+' version='+pricing.version);
  const reader=scopeModelSetting();
  return Response.json({
    version:ESTIMATOR_VERSION,
    bidPricingVersion:NET_POLICY_VERSION,
    ...estimatorRelease(),
    release:{
      id:pricing.version,
      digest:pricing.digest,
      source:pricing.source,
      stale:!live,
      held:!live,
      ...(live?{}:{message:'Call for pricing'}),
    },
    policy:await policySummary(),
    modelPolicy:estimatorModelConfiguration(),
    scopeReader:{model:reader.model,source:reader.source,ignored:reader.ignored||null},
    learnedBookLines:(await readLearnedLines()).length,
  },{headers:{'cache-control':'no-store'}});
}
