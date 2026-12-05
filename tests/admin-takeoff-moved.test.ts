/**
 * /admin/takeoff is a notice only (Jared, 4 December 2026, QA t2153u section 7).
 * The page does not run a tool and does not show a figure.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import TakeoffPage from "../app/admin/takeoff/page.tsx";
import { TakeoffMovedNotice } from "../app/admin/takeoff/notice.tsx";

(globalThis as typeof globalThis & { React: typeof React }).React = React;

const text = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

test("/admin/takeoff renders the moved notice", () => {
  const html = renderToStaticMarkup(React.createElement(TakeoffMovedNotice));
  const visible = text(html);
  assert.match(html, /<h1 class="text-xl">Takeoff has moved<\/h1>/);
  assert.match(html, /href="https:\/\/p5homeco\.com\/admin"/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noreferrer"/);
  assert.match(html, />Open the P5 admin<\/a>/);
  assert.match(visible, /does not run a takeoff tool/);
  assert.match(visible, /does not hold takeoff data/);
  assert.equal(html.includes(String.fromCharCode(0x2014)), false);
  assert.equal(/near me/i.test(visible), false);
  assert.equal(/\$\s?\d|\bprice|\bcost|\brate\b|\bmargin\b|\bmarkup\b|\boverhead\b|\bcontingency\b|\bprofit\b/i.test(visible), false, visible);
  assert.equal(typeof TakeoffPage, "function");
  const source = readFileSync(new URL("../app/admin/takeoff/page.tsx", import.meta.url), "utf8");
  const notice = readFileSync(new URL("../app/admin/takeoff/notice.tsx", import.meta.url), "utf8");
  assert.match(source, /<PortalShell variant="admin" title="Takeoff">/);
  assert.match(source, /<TakeoffMovedNotice \/>/);
  assert.doesNotMatch(`${source}\n${notice}`, /estimateEngine|priceBook|HandymanPlanningRange|calculateEstimate|activeBook\(/);
});

test("the takeoff notice stays under the noindex admin layout", () => {
  const layout = readFileSync(new URL("../app/admin/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /index:\s*false/);
  assert.match(layout, /follow:\s*false/);
  assert.match(layout, /nocache:\s*true/);
  assert.match(layout, /nosnippet:\s*true/);
});
