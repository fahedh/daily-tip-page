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

test("footer-border: footer has a 1px solid light grey top border, no horizontal scrolling", async () => {
  const browser = await launch();
  try {
    for (const viewport of [{ width: 375, height: 667 }, { width: 1280, height: 800 }]) {
      const context = await browser.newContext({ viewport, colorScheme: "light" });
      const page = await context.newPage();
      await page.goto(pageUrl);
      const result = await page.evaluate(() => {
        const s = getComputedStyle(document.querySelector("footer"));
        return {
          width: s.borderTopWidth,
          style: s.borderTopStyle,
          color: s.borderTopColor,
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth,
        };
      });
      assert.equal(result.width, "1px");
      assert.equal(result.style, "solid");
      const rgb = result.color.match(/\d+/g).map(Number);
      assert.ok(rgb.length >= 3 && rgb.slice(0, 3).every((c) => c >= 200 && c <= 235 && c === rgb[0]), `light grey, got ${result.color}`);
      assert.ok(result.scrollW <= result.clientW, `no horizontal scroll at ${viewport.width}px`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
});
