/**
 * Jared, 4 December 2026 (t2199u): a customer price comes from the published
 * release or it is held. The compiled baseline is not a price we show.
 * The shared fixture from p5-home-co PR #292 is synced when that head is final.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ReleasedLaborSentence } from '../components/pricing/ReleasedLaborSentence.tsx';
import { sitePricing } from '../lib/p5/pricingReleaseClient.ts';

(globalThis as typeof globalThis & { React: typeof React }).React = React;

const FIXED_INPUT = {
  brand: 'handyman',
  project: 'handyman',
  tasks: { outlet: 1 },
} as const;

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
      ? { held: false, version: release.version, digest: release.digest, input: FIXED_INPUT }
      : { held: true, message: 'Call for pricing', input: FIXED_INPUT };
    assert.equal(held.held, true);
    assert.equal(held.message, 'Call for pricing');
    assert.equal('price' in held, false);
  } finally {
    if (previous === undefined) delete process.env.P5_PRICING_RELEASE_TOKEN;
    else process.env.P5_PRICING_RELEASE_TOKEN = previous;
    delete process.env.P5_PRICING_RELEASE;
  }
});
