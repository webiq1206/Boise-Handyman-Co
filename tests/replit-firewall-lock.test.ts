/**
 * Replit's package firewall blocks npm install when the lockfile resolves a
 * package Socket marks as known malware. yocto-queue 0.1.0 (the queue inside
 * p-limit 3) is refused as "Easter Egg for Russian Users". p-limit 2.3.0 is
 * pinned under @google-cloud/storage and p-locate, the two parents that ask
 * for p-limit 3. The other names are protestware that must not be installed.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const LOCK = "package-lock.json";
const BLOCKED = ["yocto-queue", "es5-ext", "event-source-polyfill", "node-ipc", "peacenotwar"] as const;

test("the lockfile does not resolve firewall-blocked packages", () => {
  const text = readFileSync(new URL("../package-lock.json", import.meta.url), "utf8");
  const lock = JSON.parse(text) as { packages?: Record<string, { version?: string }> };
  const hits: string[] = [];
  for (const name of BLOCKED) {
    if (text.includes(name)) hits.push(`${LOCK} mentions ${name}`);
  }
  for (const [path, meta] of Object.entries(lock.packages ?? {})) {
    const marker = "node_modules/";
    const at = path.lastIndexOf(marker);
    const installed = at === -1 ? "" : path.slice(at + marker.length);
    if ((BLOCKED as readonly string[]).includes(installed)) {
      hits.push(`${path} is ${installed}@${meta.version ?? "?"}`);
    }
  }
  assert.deepEqual(hits, []);
});

test("p-limit is 2.3.0 for storage and p-locate", () => {
  const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8")) as {
    packages?: Record<string, { version?: string }>;
  };
  const packages = lock.packages ?? {};
  assert.equal(packages["node_modules/@google-cloud/storage/node_modules/p-limit"]?.version, "2.3.0");
  assert.equal(packages["node_modules/p-locate/node_modules/p-limit"]?.version, "2.3.0");
  const limits = Object.entries(packages).filter(([path]) => path.endsWith("node_modules/p-limit"));
  assert.equal(limits.length, 2);
  for (const [path, meta] of limits) assert.equal(meta.version, "2.3.0", path);
});
