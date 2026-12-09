import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pageUrl = pathToFileURL(join(root, "index.html")).href;

let browser;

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

before(async () => {
  browser = await launch();
});

after(async () => {
  await browser?.close();
});

const sizes = [
  { width: 375, height: 667 },
  { width: 1280, height: 800 },
];

// mode "clipboard": record what navigator.clipboard.writeText receives.
// mode "fallback": remove navigator.clipboard and record execCommand("copy").
async function openPage(viewport, mode) {
  const context = await browser.newContext({ viewport });
  await context.addInitScript((m) => {
    window.__copied = [];
    if (m === "clipboard") {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText(text) {
            window.__copied.push(text);
            return Promise.resolve();
          },
        },
      });
    } else {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
      document.execCommand = function (cmd) {
        if (cmd !== "copy") {
          return false;
        }
        const a = document.activeElement;
        window.__copied.push(a && "value" in a ? a.value : "");
        return true;
      };
    }
  }, mode);
  const page = await context.newPage();
  await page.clock.install();
  await page.goto(pageUrl);
  return { page, context };
}

for (const viewport of sizes) {
  const label = `${viewport.width}px`;

  test(`share: Share sits under the tip, is small and muted, no horizontal scrolling (${label})`, async () => {
    const { page, context } = await openPage(viewport, "clipboard");
    try {
      const share = page.locator("#share");
      assert.equal((await share.textContent()).trim(), "Share");
      assert.ok(await share.isVisible(), "Share is visible");
      const m = await page.evaluate(() => {
        const s = document.getElementById("share");
        const r = s.getBoundingClientRect();
        return {
          top: r.top,
          left: r.left,
          right: r.right,
          tipBottom: document.getElementById("tip").getBoundingClientRect().bottom,
          fontSize: parseFloat(getComputedStyle(s).fontSize),
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        };
      });
      assert.ok(m.top >= m.tipBottom, "Share is below the tip");
      assert.ok(m.fontSize <= 16, "Share text is small");
      assert.ok(m.left >= 0 && m.right <= m.clientWidth, "Share sits inside the screen");
      assert.ok(m.scrollWidth <= m.clientWidth, "no horizontal scrolling");
    } finally {
      await context.close();
    }
  });

  test(`share: pressing copies the page address and shows "Link copied" for two seconds (${label})`, async () => {
    const { page, context } = await openPage(viewport, "clipboard");
    try {
      const share = page.locator("#share");
      await share.click();
      await page.waitForFunction(() => document.getElementById("share").textContent === "Link copied");
      assert.deepEqual(await page.evaluate(() => window.__copied), [pageUrl]);
      assert.equal((await share.textContent()).trim(), "Link copied");

      await page.clock.runFor(1900);
      assert.equal((await share.textContent()).trim(), "Link copied", "still copied just before two seconds");
      await page.clock.runFor(200);
      assert.equal((await share.textContent()).trim(), "Share", "back to Share after two seconds");

      const scroll = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      assert.ok(scroll[0] <= scroll[1], "no horizontal scrolling");
    } finally {
      await context.close();
    }
  });

  test(`share: pressing again during the two seconds restarts the timer (${label})`, async () => {
    const { page, context } = await openPage(viewport, "clipboard");
    try {
      const share = page.locator("#share");
      await share.click();
      await page.waitForFunction(() => document.getElementById("share").textContent === "Link copied");
      await page.clock.runFor(1500);
      await share.click();
      await page.waitForFunction(() => window.__copied.length === 2);
      await page.clock.runFor(1500);
      assert.equal((await share.textContent()).trim(), "Link copied", "3 seconds after the first press, 1.5 after the second");
      await page.clock.runFor(600);
      assert.equal((await share.textContent()).trim(), "Share", "2 seconds after the second press");
    } finally {
      await context.close();
    }
  });

  test(`share: falls back to a safe copy when navigator.clipboard is unavailable (${label})`, async () => {
    const { page, context } = await openPage(viewport, "fallback");
    try {
      const share = page.locator("#share");
      await share.click();
      await page.waitForFunction(() => document.getElementById("share").textContent === "Link copied");
      assert.deepEqual(await page.evaluate(() => window.__copied), [pageUrl]);
      assert.equal(await page.locator("textarea").count(), 0, "temporary field is removed");
      await page.clock.runFor(2100);
      assert.equal((await share.textContent()).trim(), "Share");
    } finally {
      await context.close();
    }
  });
}

test("share: the page makes no outside requests", async () => {
  const { page, context } = await openPage(sizes[0], "clipboard");
  try {
    const requests = [];
    page.on("request", (r) => requests.push(r.url()));
    await page.reload();
    await page.locator("#share").click();
    assert.ok(requests.every((u) => u.startsWith("file:")), `only local files: ${requests.join(", ")}`);
  } finally {
    await context.close();
  }
});
