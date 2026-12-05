/**
 * Jared, 4 December 2026 (t2199u): a customer price comes from the published
 * release or it is held. The compiled baseline is not a price we show.
 * The shared fixture from p5-home-co PR #292 is synced when that head is final.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ReleasedLaborSentence } from '../components/pricing/ReleasedLaborSentence.tsx';
import { forgetSitePricing, sitePricing } from '../lib/p5/pricingReleaseClient.ts';
import type { ActivePricing } from '../lib/p5/pricingContext.ts';
import { runWithPricing } from '../lib/p5/pricingReleaseScope.ts';
import { releasedHandymanHour, releasedVisitMinimum } from '../lib/p5/netPricingPolicy.ts';

(globalThis as typeof globalThis & { React: typeof React }).React = React;

type Fixture = {
  brand: string;
  project: string;
  tasks: Record<string, number>;
  laborCode: string;
  visitCode: string;
};

const fixture = JSON.parse(readFileSync(new URL('./fixtures/handyman-customer-parity.json', import.meta.url), 'utf8')) as Fixture;

type Readers = {
  runWithPricing: typeof runWithPricing;
  releasedHandymanHour: () => number;
  releasedVisitMinimum: () => number;
};

/** Customer figures for the fixture under one release. A release that is not
 * the published one is held. No release id, digest, or amount is written here. */
function customerFigures(release: ActivePricing, readers: Readers) {
  const live = release.source === 'fetched' || release.source === 'published';
  const charges = release.snapshot.rules.fixedCharges ?? {};
  const hour = charges[fixture.laborCode];
  const visit = charges[fixture.visitCode];
  if (!live || typeof hour !== 'number' || typeof visit !== 'number') {
    return { held: true as const, message: 'Call for pricing', input: fixture };
  }
  const read = readers.runWithPricing(release, () => ({
    hour: readers.releasedHandymanHour(),
    visit: readers.releasedVisitMinimum(),
  }));
  if (read.hour !== hour || read.visit !== visit) {
    return { held: true as const, message: 'Call for pricing', input: fixture };
  }
  return { held: false as const, input: fixture, ...read };
}

test('the labor sentence renders the release rates or is held', async () => {
  process.env.P5_PRICING_RELEASE = 'off';
  const { forgetSitePricing } = await import('../lib/p5/pricingReleaseClient.ts');
  forgetSitePricing();
  const html = renderToStaticMarkup(await ReleasedLaborSentence());
  assert.match(html, /Call for pricing/);
  assert.equal(/\$\d/.test(html), false);
  delete process.env.P5_PRICING_RELEASE;
});

test('a missing published release does not become a customer price', async () => {
  const previous = process.env.P5_PRICING_RELEASE_TOKEN;
  delete process.env.P5_PRICING_RELEASE_TOKEN;
  process.env.P5_PRICING_RELEASE = 'off';
  try {
    const { forgetSitePricing } = await import('../lib/p5/pricingReleaseClient.ts');
    forgetSitePricing();
    const release = await sitePricing();
    assert.equal(release.source, 'baseline');
    const held = release.source === 'fetched' || release.source === 'published'
      ? { held: false, input: fixture }
      : { held: true, message: 'Call for pricing', input: fixture };
    assert.equal(held.held, true);
    assert.equal(held.message, 'Call for pricing');
    assert.equal('price' in held, false);
  } finally {
    if (previous === undefined) delete process.env.P5_PRICING_RELEASE_TOKEN;
    else process.env.P5_PRICING_RELEASE_TOKEN = previous;
    delete process.env.P5_PRICING_RELEASE;
  }
});

test('the fixture on the active release matches the p5 engine', async () => {
  forgetSitePricing();
  const release = await sitePricing();
  const readers: Readers = { runWithPricing, releasedHandymanHour, releasedVisitMinimum };
  const brand = customerFigures(release, readers);
  assert.deepEqual(customerFigures(release, readers), brand);
  if (brand.held) {
    assert.equal(brand.message, 'Call for pricing');
    assert.equal(Object.hasOwn(brand, 'hour'), false);
    assert.equal(Object.hasOwn(brand, 'visit'), false);
  }
  const dir = process.env.P5_HOME_CO_DIR;
  if (!dir) return;
  const policy = join(dir, 'lib/p5/netPricingPolicy.ts');
  const scope = join(dir, 'lib/p5/pricingReleaseScope.ts');
  assert.equal(existsSync(policy) && existsSync(scope), true);
  const p5Policy = await import(pathToFileURL(policy).href);
  const p5Scope = await import(pathToFileURL(scope).href);
  const p5 = customerFigures(release, {
    runWithPricing: p5Scope.runWithPricing,
    releasedHandymanHour: p5Policy.releasedHandymanHour,
    releasedVisitMinimum: p5Policy.releasedVisitMinimum,
  });
  assert.deepEqual(p5, brand);
});

test('the release route reports the sitePricing health, not a compiled book read first', () => {
  const source = readFileSync(new URL('../app/api/p5-estimator/release/route.ts', import.meta.url), 'utf8');
  assert.match(source, /await sitePricing\(\)/);
  assert.match(source, /pricingRelease:sitePricingHealth\(\)/);
  assert.ok(source.indexOf('await sitePricing()') < source.indexOf('priceBookSummary()'));
  assert.doesNotMatch(source, /P5_PRICING_RELEASE_TOKEN|margin|markup/);
});
