import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SERVICES } from '../shared/contentData.ts';

const servicePaths = new Set(SERVICES.map(({ slug }) => '/services/' + slug));

for (const file of ['llms.txt', 'llms-full.txt']) {
  const text = readFileSync('public/' + file, 'utf8');

  test(file + ' distinguishes licensed partner work from referrals', () => {
    assert.match(text, /licensed trade partners for minor plumbing and electrical repairs/i);
    assert.match(text, /same written quote and visit plan/i);
    assert.match(text, /refer [^.]*repipes [^.]*panel work to specialists/i);
    assert.doesNotMatch(text, /a licensed trade[^.]*out of scope/i);
  });

  test(file + ' links to service and area directories without guessing city routes', () => {
    assert.match(text, /https:\/\/boisehandyman\.co\/services\)/);
    assert.match(text, /https:\/\/boisehandyman\.co\/areas\)/);
    assert.doesNotMatch(text, /\/(?:areas|services)\/\{/);
    for (const path of text.match(/\/services\/[a-z0-9/-]+/gi) ?? []) {
      assert.ok(servicePaths.has(path), 'Unexpected service link ' + path);
    }
  });

  test(file + ' separates the budget range from a quote request', () => {
    const lines = text.split('\n');
    const estimates = lines.filter(line => line.includes('/instant-estimate'));
    const inquiries = lines.filter(line => line.includes('/estimate'));
    assert.ok(estimates.length && inquiries.length);
    for (const line of estimates) {
      assert.match(line, /preliminary price range/i);
      assert.doesNotMatch(line, /written quote|final price/i);
    }
    for (const line of inquiries) {
      assert.match(line, /written quote/i);
      assert.match(line, /repair list and photos/i);
    }
  });
}
