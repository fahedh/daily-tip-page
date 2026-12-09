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
        // Try the next installed browser, as in the other page tests.
      }
    }
    throw firstError;
  }
}

test("today-date: today's date appears once directly above the tip in small centred grey text and fits phone and desktop widths", async () => {
  const browser = await launch();
  try {
    for (const viewport of [
      { width: 320, height: 568 },
      { width: 375, height: 667 },
      { width: 1280, height: 800 }
    ]) {
      for (const colorScheme of ["light", "dark"]) {
        const context = await browser.newContext({ viewport, colorScheme });
        try {
          const page = await context.newPage();
          await page.goto(pageUrl);
          const date = page.locator("#today-date");
          const label = `${viewport.width}px, ${colorScheme}`;
          assert.equal(await date.count(), 1, `${label}: one date element`);
          assert.ok(await date.isVisible(), `${label}: date is visible`);
          const m = await page.evaluate(() => {
            const date = document.getElementById("today-date");
            const tip = document.getElementById("tip");
            const day = document.getElementById("day-of-week");
            const style = getComputedStyle(date);
            const dayStyle = getComputedStyle(day);
            const box = date.getBoundingClientRect();
            return {
              text: date.textContent.trim(),
              expected: new Date().toLocaleDateString("en-GB", {
                day: "numeric", month: "long", year: "numeric"
              }),
              occurrences: document.body.innerText.split(date.textContent.trim()).length - 1,
              directlyBeforeTip: date.nextElementSibling === tip,
              bottom: box.bottom,
              tipTop: tip.getBoundingClientRect().top,
              left: box.left,
              right: box.right,
              width: box.width,
              color: style.color,
              dayColor: dayStyle.color,
              font: parseFloat(style.fontSize),
              dayFont: parseFloat(dayStyle.fontSize),
              tipFont: parseFloat(getComputedStyle(tip).fontSize),
              align: style.textAlign,
              scrollWidth: document.documentElement.scrollWidth,
              bodyScrollWidth: document.body.scrollWidth,
              clientWidth: document.documentElement.clientWidth
            };
          });
          assert.equal(m.text, m.expected, `${label}: matches the visitor's current date`);
          assert.equal(m.occurrences, 1, `${label}: date text appears once`);
          assert.ok(m.directlyBeforeTip && m.bottom <= m.tipTop, `${label}: directly above the tip`);
          assert.equal(m.color, m.dayColor, `${label}: same muted grey as the weekday`);
          assert.equal(m.color, colorScheme === "light" ? "rgb(91, 99, 107)" : "rgb(160, 167, 175)", `${label}: grey in this colour scheme`);
          assert.equal(m.font, m.dayFont, `${label}: same small font as the weekday`);
          assert.ok(m.font > 0 && m.font <= 14 && m.font < m.tipFont, `${label}: small readable text`);
          assert.equal(m.align, "center", `${label}: centred text`);
          assert.ok(m.width > 0 && m.left >= 0 && m.right <= m.clientWidth, `${label}: date fits the screen`);
          assert.ok(m.scrollWidth <= m.clientWidth && m.bodyScrollWidth <= m.clientWidth, `${label}: no horizontal scrolling`);

          const firstTip = await page.locator("#tip").textContent();
          await page.locator("#show-another").click();
          assert.notEqual(await page.locator("#tip").textContent(), firstTip, `${label}: button changes the tip`);
          assert.equal(await date.textContent(), m.text, `${label}: button preserves the date`);
          const remaining = await page.evaluate(() => {
            const tip = document.getElementById("tip");
            const index = Number(tip.dataset.tipIndex);
            return {
              weekdayFollows: tip.nextElementSibling.id === "day-of-week",
              countFollows: tip.nextElementSibling.nextElementSibling.id === "tip-count",
              count: document.getElementById("tip-count").textContent,
              expectedCount: `Tip ${index + 1} of ${window.TIPS.length}`,
              year: document.getElementById("year").textContent,
              expectedYear: String(new Date().getFullYear())
            };
          });
          assert.ok(remaining.weekdayFollows && remaining.countFollows, `${label}: weekday and count remain under the tip`);
          assert.equal(remaining.count, remaining.expectedCount, `${label}: count tracks the new tip`);
          assert.equal(remaining.year, remaining.expectedYear, `${label}: footer keeps the current year`);
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
});

test("today-date-local-clock: date follows the visitor's clock and timezone on opening and reload", async () => {
  const browser = await launch();
  try {
    for (const [timezoneId, expected] of [
      ["America/Los_Angeles", "31 December 2031"],
      ["Asia/Tokyo", "1 January 2032"]
    ]) {
      const context = await browser.newContext({ timezoneId });
      try {
        await context.clock.setFixedTime(new Date("2032-01-01T00:30:00Z"));
        const page = await context.newPage();
        await page.goto(pageUrl);
        assert.equal(await page.locator("#today-date").textContent(), expected, timezoneId);
        await page.reload();
        assert.equal(await page.locator("#today-date").textContent(), expected, `${timezoneId}: reload`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
});
