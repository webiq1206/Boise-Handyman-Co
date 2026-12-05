#!/usr/bin/env node
/**
 * Customer-facing dollar figures must come from the published pricing release
 * or be absent. This guard fails the build when a selling price is written
 * into customer copy. The allowlist is legal and non-price only: city permit
 * fees, retail parts a customer buys, the 1 to 2 percent budgeting rule, and
 * the schema.org price band "$$" (that band has no digit, so it never matches
 * here). A job price, an hourly rate, or a per-square-foot figure never
 * belongs on the allowlist.
 *
 * Owner, 4 December 2026: nothing hardcoded. Staff screens and the retired
 * cost book are not customer copy and are not scanned.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('../..', import.meta.url).pathname;

/** Exact phrases, by file, that are not a price for our work. */
const ALLOW = {
  'shared/content/cityServiceCopy.ts': [
    'total value is $500 or under',
    'work valued at $500 or less',
    'starting with a $34 base and adding $22.25',
    'residential fence application at $25',
    'permit costs $65',
    'lists it at $10',
    'which costs $10 and is nonrefundable',
    'at a $34 base plus $15.75 per fixture',
  ],
  'shared/content/areaCopy.ts': [
    'listed at $10 on the city fee schedule',
    'a $10 nonrefundable fee',
    'lists a $25 residential fence application fee, and a $65 reinstatement fee',
    'total value of $500 or less',
  ],
  'shared/content/wave2/tv-mounting-and-anchoring-guide.ts': ['a $20 strap'],
  'shared/content/wave2/diy-vs-hiring-a-handyman.ts': ['a $40 caulk gun kit', 'are $15 and a video'],
  'shared/content/wave2/who-supplies-materials-handyman-jobs.ts': ['a $4 part'],
  'shared/content/wave2/caulking-guide-boise-homes.ts': ['The most important $8 in', 'an $8 bead', 'the tools cost $15'],
  'shared/content/wave2/how-to-budget-home-repairs-boise.ts': ['cost $80 or $400', 'costs $80 or $400'],
  'shared/content/wave2/common-toilet-problems-and-fixes.ts': [
    'a $10 flapper or a $15 fill valve',
    'cost under $20',
    'less than $25 in parts',
    'through a $10 part',
  ],
  'shared/content/wave2/home-maintenance-budget-idaho.ts': [
    'roughly $400 to $800 per month',
    'On a $500,000 home that is $5,000 to $10,000 a year, roughly $400 to $800 a month',
    'call it $500,000 for round numbers, that is $5,000 to $10,000 a year, or roughly $400 to $800 a month',
  ],
  'shared/content/wave2/drywall-repair-cost-boise.ts': ['the materials cost you $30 to $60'],
  'shared/content/wave2/replacing-faucets-and-fixtures.ts': [
    'a $10 to $40 part',
    'that $10 to $40 part',
    'solid units run $60 to $200 at local suppliers',
    'the $39 special',
    'to save $12',
  ],
  'shared/content/wave2/what-small-home-repairs-cost-boise.ts': ['a $60 faucet and a $400 faucet'],
  'shared/content/wave2/small-home-upgrade-ideas-boise.ts': ['can cost $40 or $400'],
  'shared/content/pillars/small-home-upgrades-that-pay-off.ts': ['a $30 track kit'],
  'shared/content/pillars/first-time-homeowner-repair-handbook.ts': ['a $15 part', 'a $15 outlet tester', 'a $15 tester'],
  'shared/content/pillars/boise-home-repair-cost-guide.ts': [
    'a $400 faucet installs for the same labor as a $90 one',
    'a $90 builder-grade unit or assume you are providing the $400 one',
  ],
};

const AMOUNT = String.raw`\d{1,3}(?:,\d{3})+|\d+`;
const FIGURE = new RegExp(String.raw`\$(${AMOUNT})(?:\.\d+)?(?:\s+to\s+\$(${AMOUNT}))?`, 'g');
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

function walk(dir, out, skip) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const path = join(dir, name);
    if (skip?.(path, name)) continue;
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out, skip);
    else if (/\.(tsx?|mjs|txt|json)$/.test(name)) out.push(path);
  }
}

const files = [];
walk(join(ROOT, 'app'), files, (path) => /\/app\/(admin|api|subcontractor)\//.test(path));
walk(join(ROOT, 'components'), files, (path, name) =>
  /^(P5|ProjectService)/.test(name) || /\/components\/(admin|subcontractor)\//.test(path));
walk(join(ROOT, 'shared/content'), files, (_path, name) => name === 'p5PublishedFigures.json');
for (const extra of [
  'shared/resourcePdfContent.ts',
  'shared/homepageFaqs.ts',
  'shared/seoContent.ts',
  'shared/gbpProfile.ts',
  'public/llms.txt',
  'public/llms-full.txt',
  'lib/schema.ts',
]) {
  files.push(join(ROOT, extra));
}
walk(join(ROOT, 'server/services/assistant'), files);

const failures = [];
for (const path of files) {
  const rel = relative(ROOT, path);
  const text = stripComments(readFileSync(path, 'utf8'));
  const spans = (ALLOW[rel] ?? []).flatMap((phrase) => {
    const spans = [];
    let from = 0;
    while (from < text.length) {
      const at = text.indexOf(phrase, from);
      if (at < 0) break;
      spans.push([at, at + phrase.length]);
      from = at + phrase.length;
    }
    return spans;
  });
  const lines = text.split('\n');
  const starts = [];
  let cursor = 0;
  for (const line of lines) {
    starts.push(cursor);
    cursor += line.length + 1;
  }
  for (const match of text.matchAll(FIGURE)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (spans.some(([a, b]) => start >= a && end <= b)) continue;
    const line = starts.findLastIndex((n) => n <= start) + 1;
    failures.push(`${rel}:${line} ${match[0]}`);
  }
}

if (failures.length) {
  console.error('Customer copy still contains a dollar figure that is not on the non-price allowlist:');
  for (const line of failures) console.error('  ' + line);
  process.exit(1);
}
console.log(`no-dollar-literals: ${files.length} customer files, allowlist only.`);
