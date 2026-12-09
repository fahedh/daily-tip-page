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
        // Try the next browser already installed on the PC.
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

async function openPage(width = 1280) {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    permissions: ["clipboard-read", "clipboard-write"]
  });
  const page = await context.newPage();
  // Advance the real page's timers explicitly, avoiding wall-clock timing flakes.
  await page.clock.install({ time: new Date("2031-06-15T12:00:00Z") });
  await page.clock.pauseAt(new Date("2031-06-15T12:00:10Z"));
  await page.goto(pageUrl);
  return { context, page };
}

async function assertFit(page, label) {
  const metrics = await page.evaluate(() => {
    const tip = document.getElementById("tip");
    const copy = document.getElementById("copy-tip");
    const other = document.getElementById("show-another");
    const style = (element) => {
      const computed = getComputedStyle(element);
      return ["fontSize", "fontWeight", "color", "backgroundColor", "borderRadius", "padding"].map(
        (property) => computed[property]
      );
    };
    const box = copy.getBoundingClientRect();
    return {
      scrollWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      copyLeft: box.left,
      copyRight: box.right,
      copyTop: box.top,
      tipBottom: tip.getBoundingClientRect().bottom,
      directlyAfterTip: tip.nextElementSibling === copy,
      copyStyle: style(copy),
      otherStyle: style(other)
    };
  });
  assert.ok(metrics.scrollWidth <= metrics.clientWidth, `${label}: page has no horizontal scrolling`);
  assert.ok(metrics.bodyWidth <= metrics.clientWidth, `${label}: body has no horizontal scrolling`);
  assert.ok(metrics.copyLeft >= 0 && metrics.copyRight <= metrics.clientWidth, `${label}: button fits`);
  assert.ok(metrics.directlyAfterTip && metrics.copyTop >= metrics.tipBottom, `${label}: button is directly below tip`);
  assert.deepEqual(metrics.copyStyle, metrics.otherStyle, `${label}: both buttons have consistent styling`);
}

for (const width of [390, 1280]) {
  test(`copy-tip-${width}: copies only the current tip, confirms for two seconds, restarts, and fits`, async () => {
    const { context, page } = await openPage(width);
    const errors = [];
    const requests = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("request", (request) => requests.push(request.url()));
    try {
      const button = page.locator("#copy-tip");
      const tip = await page.locator("#tip").textContent();
      assert.equal(await button.textContent(), "Copy tip");
      assert.ok(await button.isVisible());
      await assertFit(page, `${width}px before copying`);

      await button.click();
      await page.getByRole("button", { name: "Copied", exact: true }).waitFor({ timeout: 1000 });
      assert.equal(await button.textContent(), "Copied", "confirmation appears immediately after copying");
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), tip, "clipboard holds only the tip");
      await assertFit(page, `${width}px while Copied`);
      await page.clock.runFor(1999);
      assert.equal(await button.textContent(), "Copied", "confirmation lasts the full two seconds");
      await page.clock.runFor(1);
      assert.equal(await button.textContent(), "Copy tip", "label resets at two seconds");

      await button.click();
      await page.getByRole("button", { name: "Copied", exact: true }).waitFor({ timeout: 1000 });
      await page.clock.runFor(1500);
      await button.click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), tip);
      // A clipboard read queues after the write; let the click handler finish too.
      await page.evaluate(() => Promise.resolve());
      await page.clock.runFor(1999);
      assert.equal(await button.textContent(), "Copied", "a second press restarts the full two seconds");
      await page.clock.runFor(1);
      assert.equal(await button.textContent(), "Copy tip");

      await page.locator("#show-another").click();
      const nextTip = await page.locator("#tip").textContent();
      assert.notEqual(nextTip, tip, "Show another tip displays a different tip");
      await button.click();
      await page.getByRole("button", { name: "Copied", exact: true }).waitFor({ timeout: 1000 });
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), nextTip, "the new tip is copied");
      await page.locator("#show-another").click();
      assert.equal(await button.textContent(), "Copy tip", "a new tip clears the old confirmation");
      await assertFit(page, `${width}px after another tip`);
      assert.deepEqual(errors, [], "copying and changing tips cause no page errors");
      assert.ok(requests.every((url) => url.startsWith("file:")), "interactions make no outside requests");
    } finally {
      await context.close();
    }
  });
}

for (const mode of ["missing", "rejected"]) {
  test(`copy-tip-fallback-${mode}: the older copy method copies the tip and restores focus`, async () => {
    const { context, page } = await openPage();
    try {
      await page.evaluate((mode) => {
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: mode === "missing" ? undefined : {
            writeText: () => Promise.reject(new Error("Clipboard unavailable"))
          }
        });
      }, mode);
      const tip = await page.locator("#tip").textContent();
      await page.locator("#copy-tip").click();
      assert.equal(await page.locator("#copy-tip").textContent(), "Copied");
      assert.equal(await page.evaluate(() => {
        delete navigator.clipboard;
        return navigator.clipboard.readText();
      }), tip, "fallback writes the actual clipboard");
      assert.equal(await page.locator("textarea").count(), 0, "temporary field is removed");
      assert.equal(await page.evaluate(() => document.activeElement.id), "copy-tip", "focus returns to button");
      await page.clock.runFor(2000);
      assert.equal(await page.locator("#copy-tip").textContent(), "Copy tip");
    } finally {
      await context.close();
    }
  });
}

test("copy-tip-failure: unavailable copy methods do not break the page or claim success", async () => {
  const { context, page } = await openPage(390);
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  try {
    for (const failure of ["false", "throw"]) {
      await page.evaluate((failure) => {
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
        document.execCommand = () => {
          if (failure === "throw") throw new Error("Copy unavailable");
          return false;
        };
      }, failure);
      await page.locator("#copy-tip").click();
      assert.equal(await page.locator("#copy-tip").textContent(), "Copy tip");
      assert.equal(await page.locator("textarea").count(), 0);
      const oldTip = await page.locator("#tip").textContent();
      await page.locator("#show-another").click();
      assert.notEqual(await page.locator("#tip").textContent(), oldTip, "Show another tip still works");
      await assertFit(page, `390px after copy returns ${failure}`);
    }
    assert.deepEqual(errors, [], "failed copying causes no unhandled page error");
  } finally {
    await context.close();
  }
});

test("copy-tip-stale: a delayed copy cannot confirm a different tip", async () => {
  const { context, page } = await openPage();
  try {
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => new Promise((resolve) => { window.finishCopy = resolve; }) }
      });
    });
    await page.locator("#copy-tip").click();
    await page.locator("#show-another").click();
    await page.evaluate(() => window.finishCopy());
    assert.equal(await page.locator("#copy-tip").textContent(), "Copy tip", "old copy cannot label the new tip Copied");
  } finally {
    await context.close();
  }
});
