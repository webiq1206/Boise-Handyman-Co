// Serve the existing locked PDF.js modules from this origin. The homeowner's
// inspection never leaves the browser. No PDF is accepted by this endpoint.
import { readFile } from "node:fs/promises";
import path from "node:path";
export const dynamic="force-static";
export const dynamicParams=false;
const modules=["pdf.min.mjs","pdf.worker.min.mjs"];
export function generateStaticParams(){return modules.map(asset=>({asset}))}
export async function GET(_request:Request,{params}:{params:Promise<{asset:string}>}){
  const {asset}=await params;
  if(!modules.includes(asset))return new Response(null,{status:404});
  const source=await readFile(path.join(process.cwd(),"node_modules","pdfjs-dist","legacy","build",asset),"utf8");
  return new Response(source,{headers:{"Content-Type":"text/javascript; charset=utf-8","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex","Cache-Control":"public, max-age=3600"}});
}
