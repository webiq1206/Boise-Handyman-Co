/**
 * Claims desk, 7 December 2026: a published price that was removed must not
 * leave a broken sentence. A link may point at /instant-estimate. The path
 * must not appear as words on the page, and the old stubs must not remain.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const ROOTS = ['shared/content', 'shared/resourcePdfContent.ts'];

function filesIn(path: string, out: string[] = []): string[] {
  if (path.endsWith('.ts')) return [path];
  for (const name of readdirSync(path)) {
    const next = join(path, name);
    if (statSync(next).isDirectory()) filesIn(next, out);
    else if (name.endsWith('.ts')) out.push(next);
  }
  return out;
}

const visible = (html: string) => html.replace(/<[^>]+>/g, ' ');

const BROKEN = [
  'comes to <a',
  'range from the instant estimate at',
  'at a preliminary <a',
  'to <a href="/instant-estimate"',
];

test('published copy does not leave a broken instant-estimate sentence', () => {
  const problems: string[] = [];
  for (const file of ROOTS.flatMap((root) => filesIn(root))) {
    const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const pattern of BROKEN) {
      if (source.includes(pattern)) problems.push(`${file} contains ${pattern}`);
    }
    if (visible(source).includes('/instant-estimate')) problems.push(`${file} shows /instant-estimate as text`);
  }
  assert.deepEqual(problems, []);
});
