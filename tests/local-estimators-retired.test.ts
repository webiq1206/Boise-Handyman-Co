/**
 * Local estimators retired (owner, 29 November 2026): "Absolutely nothing can
 * use the old original estimators."
 *
 * The only prices this site can produce come from the instant estimator framed
 * at /instant-estimate (it runs on p5homeco.com) and the shared document
 * estimator in lib/p5 (the released cost book). This site's own engines stay in
 * the repository, and nothing a visitor, the team, the chat assistant or an
 * admin screen can reach may run one.
 *
 * The check walks every import from every file under app/ (each page, layout
 * and API route) and fails when the walk arrives at a local engine. An import
 * that brings in types only is erased before the code runs and is not a use.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

/** This site's own pricing engines. Kept in the repository, reachable from nothing. */
export const LOCAL_ENGINES = [
  "shared/estimateEngine.ts",
  "shared/costCatalog.ts",
  "shared/p5PlanningSellRates.ts",
  "shared/costs/",
  "shared/legacy/",
  "shared/takeoff/bid.ts",
  "shared/takeoff/costBook.ts",
  "shared/plans/estimateInput.ts",
];

const isEngine = (file: string) => LOCAL_ENGINES.some((engine) => (engine.endsWith("/") ? file.startsWith(engine) : file === engine));

function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) out.push(...filesUnder(rel));
    else if (/\.(ts|tsx|mts|js|jsx|mjs)$/.test(name) && !/\.d\.ts$/.test(name)) out.push(rel);
  }
  return out;
}

function resolveImport(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = spec.slice(2);
  else if (spec.startsWith(".")) base = relative(ROOT, resolve(ROOT, dirname(from), spec));
  else return null;
  const tries = [base, `${base}.ts`, `${base}.tsx`, `${base}.mts`, `${base}.js`, `${base}.mjs`, `${base}/index.ts`, `${base}/index.tsx`, base.replace(/\.js$/, ".ts")];
  for (const candidate of tries) {
    if (existsSync(join(ROOT, candidate)) && statSync(join(ROOT, candidate)).isFile()) return candidate.split("\\").join("/");
  }
  return null;
}

/** Every module a file loads when it runs. Type-only imports and exports are left out. */
export function runtimeImports(file: string): string[] {
  const source = readFileSync(join(ROOT, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const found: string[] = [];
  const statement = /\b(import|export)\s+(type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"]/g;
  for (let m = statement.exec(source); m; m = statement.exec(source)) {
    if (m[2]) continue;
    // `import { type A, type B } from` brings nothing in at run time either.
    const names = /^\{([\s\S]*)\}$/.exec(m[3].trim());
    if (names && names[1].split(",").map((n) => n.trim()).filter(Boolean).every((n) => n.startsWith("type "))) continue;
    found.push(m[4]);
  }
  for (const pattern of [/\bimport\s*['"]([^'"]+)['"]/g, /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g, /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g]) {
    for (let m = pattern.exec(source); m; m = pattern.exec(source)) found.push(m[1]);
  }
  return found.map((spec) => resolveImport(file, spec)).filter((target): target is string => Boolean(target));
}

/** Engines reached from the entry files, each with the chain of imports that gets there. */
export function enginesReachedFrom(entries: string[]): { engine: string; chain: string[] }[] {
  const cameFrom = new Map<string, string | null>(entries.map((entry) => [entry, null]));
  const queue = [...entries];
  const hits: { engine: string; chain: string[] }[] = [];
  while (queue.length) {
    const file = queue.shift()!;
    for (const target of runtimeImports(file)) {
      if (cameFrom.has(target)) continue;
      cameFrom.set(target, file);
      if (isEngine(target)) {
        const chain = [target];
        for (let at: string | null = file; at; at = cameFrom.get(at) ?? null) chain.unshift(at);
        hits.push({ engine: target, chain });
        continue;
      }
      queue.push(target);
    }
  }
  return hits;
}

test("the local engines are still in the repository", () => {
  for (const engine of LOCAL_ENGINES) assert.ok(existsSync(join(ROOT, engine)), `${engine} is kept, unreachable, until the owner removes it`);
});

test("no page, layout or API route can reach a local pricing engine", () => {
  const hits = enginesReachedFrom(filesUnder("app"));
  assert.deepEqual(
    hits.map((hit) => hit.chain.join(" -> ")),
    [],
    "a local pricing engine is reachable from the site",
  );
});

test("the walk itself sees a value import and ignores a type import", () => {
  const sample = "components/sections/HandymanPlanningRange.tsx";
  assert.ok(existsSync(join(ROOT, sample)), "the retired slider is still in the repository");
  assert.ok(runtimeImports(sample).includes("shared/estimateEngine.ts"), "the retired slider imports the engine, so the walk must see it");
  assert.equal(enginesReachedFrom([sample]).length > 0, true);
});
