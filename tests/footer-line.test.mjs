import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pageUrl = pathToFileURL(join(root, "index.html")).href;
const line = "A new tip every day";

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

test("footer-line: 'A new tip every day' appears once in the footer, below the tip, with no horizontal scrolling", async () => {
  const browser = await launch();
  try {
    for (const viewport of [{ width: 375, height: 667 }, { width: 1280, height: 800 }]) {
      const label = `${viewport.width}px`;
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await page.goto(pageUrl);

      const body = (await page.locator("body").innerText()).replace(/\s+/g, " ");
      assert.equal(body.split(line).length - 1, 1, `${label}: line appears once on the page`);

      const footerLine = page.locator("footer").getByText(line, { exact: true });
      assert.equal(await footerLine.count(), 1, `${label}: line is inside the footer once`);
      assert.ok(await footerLine.isVisible(), `${label}: line is visible`);

      const footerText = (await page.locator("footer").textContent()).replace(/\s+/g, " ");
      assert.ok(footerText.includes("Tips are chosen at random."), `${label}: existing footer text still shows`);
      assert.ok(footerText.includes(String(await page.evaluate(() => new Date().getFullYear()))), `${label}: year still shows`);

      const m = await page.evaluate((text) => {
        const tip = document.getElementById("tip").getBoundingClientRect();
        const el = [...document.querySelectorAll("footer *")].find((e) => e.textContent.trim() === text);
        const rect = el.getBoundingClientRect();
        const tipFont = parseFloat(getComputedStyle(document.getElementById("tip")).fontSize);
        return {
          tipBottom: tip.bottom,
          lineTop: rect.top,
          left: rect.left,
          right: rect.right,
          lineFont: parseFloat(getComputedStyle(el).fontSize),
          tipFont,
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth,
        };
      }, line);
      assert.ok(m.lineTop >= m.tipBottom, `${label}: line sits below the tip`);
      assert.ok(m.lineFont < m.tipFont, `${label}: line text is small`);
      assert.ok(m.left >= 0 && m.right <= m.clientW, `${label}: line sits inside the screen`);
      assert.ok(m.scrollW <= m.clientW, `${label}: no horizontal scrolling`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
});
