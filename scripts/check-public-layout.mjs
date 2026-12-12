import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";

const root = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const executablePath = process.env.CHROME_PATH;
if (!executablePath) throw new Error("Set CHROME_PATH to your Chromium or Chrome executable.");

const core = [
  "/", "/research", "/predictions", "/predictions/labor-market-watch",
  "/predictions/early-career-employment-decline", "/predictions/median-wage-impact",
  "/predictions/white-collar-professional-displacement", "/predictions/ai-business-formation",
  "/methodology", "/data-sources", "/signals", "/task-visualizer", "/scorecard",
  "/occupation-exposure", "/occupation-exposure/accountants-and-auditors",
  "/work-in-2046", "/future", "/learn/reading-list", "/productivity", "/demand-elasticity", "/model",
  "/assessment", "/assessment/start", "/assessment/methodology", "/history", "/j-curve",
];
const paths = process.argv.length > 3 ? process.argv.slice(3) : core;
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: process.env.CHROME_NO_SANDBOX === "1" ? ["--no-sandbox", "--disable-dev-shm-usage"] : [],
});
let errors = 0;
try {
  await Promise.all([320, 390, 1280].map(async width => {
    const page = await browser.newPage();
    await page.setCacheEnabled(false);
    await page.setViewport({ width, height: 900, isMobile: width < 600, hasTouch: width < 600 });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    for (const path of paths) {
      try {
        const response = await page.goto(new URL(path, root).href, { waitUntil: "domcontentloaded", timeout: 90000 });
        assert.equal(response?.status(), 200);
        await page.waitForSelector("main h1", { visible: true, timeout: 12000 });
        await page.evaluate(() => document.fonts.ready.then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
        const result = await page.evaluate(() => {
          const main = document.querySelector("main");
          const h = main?.querySelector("h1");
          const animated = h?.querySelector("[data-headline-motion] em[data-turn]");
          const typography = element => {
            const style = getComputedStyle(element);
            return [style.fontFamily, style.fontSize, style.fontWeight];
          };
          return {
            mains: document.querySelectorAll("main").length,
            headings: main?.querySelectorAll("h1").length,
            overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth,
            headline: h?.getAttribute("aria-label"),
            movingWord: animated?.textContent,
            matchingType: animated && h ? JSON.stringify(typography(h)) === JSON.stringify(typography(animated)) : null,
          };
        });
        assert.equal(result.mains, 1, "each page has one main landmark");
        assert.equal(result.headings, 1, "each page has one visible hierarchy starting at h1");
        assert.ok(result.overflow <= 2, `page overflows by ${result.overflow}px`);
        if (path === "/") {
          assert.equal(result.headline, "What’s AI doing to work?");
          assert.equal(result.movingWord, "work?");
          assert.equal(result.matchingType, true, "moving word must inherit headline typography");
        }
        console.log(`PASS ${width}px ${path}`);
      } catch (error) {
        errors++;
        console.error(`FAIL ${width}px ${path}: ${error.message}`);
      }
    }
    await page.close();
  }));
} finally {
  await browser.close();
}
if (errors) process.exitCode = 1;
