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

async function state(page) {
  return page.evaluate(() => ({
    tip: document.getElementById("tip").textContent,
    count: document.getElementById("tip-count").textContent,
    previousDisabled: document.getElementById("previous-tip").disabled,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    total: window.TIPS.length,
    tips: window.TIPS
  }));
}

function assertMatches(s, label) {
  const n = s.tips.indexOf(s.tip) + 1;
  assert.ok(n >= 1, `${label}: the tip shown is one of the tips`);
  assert.equal(s.count, `Tip ${n} of ${s.total}`, `${label}: Tip N of M matches the tip shown`);
}

test("previous-tip: disabled on a fresh page, goes back, Show another still differs, fits phone and desktop", async () => {
  const browser = await launch();
  try {
    for (const viewport of [{ width: 320, height: 568 }, { width: 375, height: 667 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
      const label = `${viewport.width}px`;
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      try {
        await page.goto(pageUrl);
        const prev = page.locator("#previous-tip");
        const another = page.locator("#show-another");

        assert.equal((await prev.textContent()).trim(), "Previous tip", `${label}: button text`);
        assert.equal(await prev.getAttribute("class"), await another.getAttribute("class"), `${label}: styled like the other button`);

        const first = await state(page);
        assert.equal(first.previousDisabled, true, `${label}: disabled on a fresh page`);
        assertMatches(first, `${label} first`);

        // Beside the existing button: same row, Previous on the right.
        const [a, p] = await Promise.all([another.boundingBox(), prev.boundingBox()]);
        assert.ok(Math.abs(a.y - p.y) < 2 || p.y >= a.y + a.height - 1, `${label}: previous sits at or below the other button`);
        // On narrow phones the buttons may wrap onto two lines; on wide screens they share a row.
        if (viewport.width >= 768) {
          assert.ok(Math.abs(a.y - p.y) < 2 && p.x >= a.x + a.width, `${label}: buttons share a row`);
        }
        for (const box of [a, p]) {
          assert.ok(box.x >= 0 && box.x + box.width <= viewport.width, `${label}: button inside the screen`);
        }

        await another.click();
        const second = await state(page);
        assert.equal(second.previousDisabled, false, `${label}: enabled after Show another`);
        assert.notEqual(second.tip, first.tip, `${label}: Show another shows a different tip`);
        assertMatches(second, `${label} second`);

        await prev.click();
        const back = await state(page);
        assert.equal(back.tip, first.tip, `${label}: Previous returns to the first tip`);
        assertMatches(back, `${label} back`);
        assert.equal(back.previousDisabled, true, `${label}: disabled again at the earliest tip`);

        // After going back, Show another still works and differs from the current tip.
        await another.click();
        const third = await state(page);
        assert.notEqual(third.tip, back.tip, `${label}: Show another after going back shows a different tip`);
        assertMatches(third, `${label} third`);
        assert.equal(third.previousDisabled, false, `${label}: enabled again`);

        // Walk a longer trail forward, then back all the way, tip by tip.
        const trail = [third.tip];
        for (let i = 0; i < 5; i++) {
          await another.click();
          trail.push((await state(page)).tip);
        }
        for (let i = trail.length - 2; i >= 0; i--) {
          await prev.click();
          const s = await state(page);
          assert.equal(s.tip, trail[i], `${label}: step back ${i}`);
          assertMatches(s, `${label} step back ${i}`);
        }
        await prev.click();
        assert.equal((await state(page)).tip, first.tip, `${label}: back at the very first tip`);
        assert.equal((await state(page)).previousDisabled, true, `${label}: disabled at the start`);

        const end = await state(page);
        assert.ok(end.scrollWidth <= end.clientWidth, `${label}: no horizontal scrolling`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
});
