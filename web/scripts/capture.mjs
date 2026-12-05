/**
 * Visual QA capture harness for the landing page.
 *
 * Loads the running site, waits for fonts and for every animated component to
 * publish its finished state (`data-ready="true"`), then writes a full-page
 * screenshot plus one screenshot per `[data-section]` element.
 *
 * Usage:
 *   node scripts/capture.mjs --out design-ref/psynapse --tag v2
 *   node scripts/capture.mjs --width 390 --height 844 --tag mobile
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, arg, i, all) => {
    if (arg.startsWith("--")) acc.push([arg.slice(2), all[i + 1] ?? "true"]);
    return acc;
  }, [])
);

const url = args.url ?? "http://localhost:3000/";
const outDir = path.resolve(args.out ?? "design-ref/psynapse");
const tag = args.tag ?? "current";
const width = Number(args.width ?? 1440);
const height = Number(args.height ?? 900);
const settle = Number(args.settle ?? 1200);

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: 1,
});
const page = await context.newPage();

await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
await page.evaluate(() => document.fonts.ready);

// Walk the page so every scroll-triggered reveal fires, then return to the top.
await page.evaluate(async () => {
  const step = window.innerHeight * 0.75;
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(settle);

// Every animated component must advertise a finished state; report the failures
// instead of silently screenshotting a half-revealed section.
const readiness = await page.evaluate(() => {
  const all = [...document.querySelectorAll("[data-ready]")];
  const pending = all.filter((el) => el.getAttribute("data-ready") !== "true");
  return {
    total: all.length,
    pending: pending.map((el) => el.getAttribute("data-section") ?? el.tagName),
  };
});

await mkdir(outDir, { recursive: true });

const fullPath = path.join(outDir, `${tag}-${width}-full.png`);
await page.screenshot({ path: fullPath, fullPage: true });

const sections = await page.evaluate(() =>
  [...document.querySelectorAll("[data-section]")].map((el) => ({
    name: el.getAttribute("data-section"),
  }))
);

for (const { name } of sections) {
  const el = page.locator(`[data-section="${name}"]`).first();
  if ((await el.count()) === 0) continue;
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await el.screenshot({ path: path.join(outDir, `${tag}-${width}-${name}.png`) });
}
await page.evaluate(() => window.scrollTo(0, 0));

const report = {
  url,
  viewport: { width, height },
  full: path.basename(fullPath),
  sections: sections.map((s) => s.name),
  readiness,
  capturedAt: new Date().toISOString(),
};
await writeFile(
  path.join(outDir, `${tag}-${width}-report.json`),
  `${JSON.stringify(report, null, 2)}\n`
);

await browser.close();

if (readiness.pending.length > 0) {
  console.error(
    `Not ready (${readiness.pending.length}/${readiness.total}): ${readiness.pending.join(", ")}`
  );
  process.exit(1);
}
console.log(`Captured ${sections.length + 1} images to ${outDir}`);
