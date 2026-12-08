import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pageUrl = pathToFileURL(join(root, "index.html")).href;

async function launch() {
  try {
    return await chromium.launch();
  } catch (firstError) {
    for (const channel of ["chrome", "msedge"]) {
      try {
        return await chromium.launch({ channel });
      } catch {
        // try the next one
      }
    }
    throw firstError;
  }
}

async function measure(browser, width, tipIndex) {
  const context = await browser.newContext({ viewport: { width, height: 800 } });
  const page = await context.newPage();
  try {
    await page.goto(pageUrl);
    return await page.evaluate((forced) => {
      const tips = window.TIPS;
      let index = forced;
      if (index === "longest") {
        index = tips.reduce((best, t, i) => (t.length > tips[best].length ? i : best), 0);
      }
      document.querySelector(".tip").textContent = tips[index];
      return {
        size: parseFloat(getComputedStyle(document.querySelector(".tip")).fontSize),
        root: parseFloat(getComputedStyle(document.documentElement).fontSize),
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      };
    }, tipIndex);
  } finally {
    await context.close();
  }
}

test("tip-size: tip is about 1.15x larger at 1280px and unchanged at 390px, with no horizontal scrolling", async () => {
  const browser = await launch();
  try {
    const desktop = await measure(browser, 1280, "longest");
    const phone = await measure(browser, 390, "longest");
    const mid = await measure(browser, 800, "longest");

    assert.ok(Math.abs(desktop.size / (1.6 * desktop.root) - 1.15) < 0.01, `desktop size ${desktop.size}px is ~1.15x 1.6rem`);
    assert.equal(phone.size, 1.25 * phone.root, "phone size unchanged at 1.25rem");
    assert.equal(mid.size, 1.6 * mid.root, "800px size unchanged at 1.6rem");
    assert.ok(desktop.scrollWidth <= desktop.clientWidth, "no horizontal overflow at 1280px");
    assert.ok(phone.scrollWidth <= phone.clientWidth, "no horizontal overflow at 390px");
  } finally {
    await browser.close();
  }
});
