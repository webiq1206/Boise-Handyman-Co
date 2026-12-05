/**
 * Desktop and mobile navigation both read FAMILY_BRAND.nav, so one entry
 * puts Request a quote on both. /quote redirects to /#consult; the link
 * goes straight to the homepage request form.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FAMILY_BRAND } from "../lib/familyBrand.ts";
import { QUOTE_FORM_HREF } from "../shared/ctaCopy.ts";

test("the site nav links Request a quote to the request form", () => {
  const link = FAMILY_BRAND.nav.find((item) => item.label === "Request a quote");
  assert.deepEqual(link, { label: "Request a quote", href: "/#consult" });
  assert.equal(link?.href, QUOTE_FORM_HREF);
  assert.equal(FAMILY_BRAND.nav.filter((item) => item.label === "Request a quote").length, 1);
  const header = readFileSync(new URL("../components/family/SiteHeader.tsx", import.meta.url), "utf8");
  const menu = readFileSync(new URL("../components/family/MobileMenu.tsx", import.meta.url), "utf8");
  assert.match(header, /<nav className="fam-header-nav"/);
  assert.match(header, /brand\.nav\.map/);
  assert.match(menu, /<nav className="fam-menu-nav"/);
  assert.match(menu, /brand\.nav\.map/);
  assert.equal(header.includes(String.fromCharCode(0x2014)), false);
  assert.equal(menu.includes(String.fromCharCode(0x2014)), false);
  assert.equal(/near me/i.test(`${link?.label} ${link?.href}`), false);
});
