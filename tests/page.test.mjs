import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
    // Fall back to a browser already installed on the PC.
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

// The page picks with Math.random(). window.name survives reloads in a tab, so
// the test sets it to control the random value for the next load.
async function newPage(viewport) {
  const context = await browser.newContext({ viewport: viewport ?? { width: 1280, height: 800 } });
  await context.addInitScript(() => {
    const value = parseFloat(window.name);
    if (!Number.isNaN(value)) {
      Math.random = () => value;
    }
  });
  const page = await context.newPage();
  return { page, context };
}

async function openWith(page, randomValue, reload) {
  await page.evaluate((v) => {
    window.name = String(v);
  }, randomValue);
  if (reload) {
    await page.reload();
  } else {
    await page.goto(pageUrl);
  }
}

function valueFor(index, count) {
  return (index + 0.5) / count;
}

before(async () => {
  browser = await launch();
});

after(async () => {
  await browser?.close();
});

test("random-tip: every bundled tip can be shown and each reload selects again", async () => {
  const { page, context } = await newPage();
  try {
    await page.goto(pageUrl);
    const tips = await page.evaluate(() => window.TIPS);
    assert.ok(tips.length >= 3, "at least three tips are bundled");

    for (let i = 0; i < tips.length; i++) {
      await openWith(page, valueFor(i, tips.length), true);
      const shown = (await page.locator("#tip").textContent()).trim();
      assert.equal(shown, tips[i], `random value for tip ${i} shows tip ${i}`);
      assert.ok(await page.locator("#tip").isVisible(), "tip is visible");
    }

    // Reload runs the selection again: two different random inputs, two different tips.
    await openWith(page, 0.0, true);
    const first = await page.locator("#tip").textContent();
    await openWith(page, 0.999, true);
    const second = await page.locator("#tip").textContent();
    assert.equal(first.trim(), tips[0]);
    assert.equal(second.trim(), tips[tips.length - 1]);
    assert.notEqual(first, second);

    // Same random input twice shows the same tip again (repeats allowed).
    await openWith(page, 0.5, true);
    const again = await page.locator("#tip").textContent();
    await openWith(page, 0.5, true);
    assert.equal(await page.locator("#tip").textContent(), again);
  } finally {
    await context.close();
  }
});

test("static-page: works from plain files with no outside requests or data collection", async () => {
  const { page, context } = await newPage();
  const requested = [];
  page.on("request", (request) => requested.push(request.url()));
  const consoleErrors = [];
  page.on("pageerror", (error) => consoleErrors.push(String(error)));
  try {
    await page.goto(pageUrl);
    await page.reload();
    assert.ok((await page.locator("#tip").textContent()).trim().length > 0, "a tip is shown");
    assert.ok(requested.length > 0);
    for (const url of requested) {
      assert.ok(url.startsWith("file:"), `request stays on local files: ${url}`);
    }
    assert.deepEqual(consoleErrors, []);
    assert.deepEqual(await context.cookies(), [], "no cookies are set");
    assert.equal(await page.evaluate(() => localStorage.length), 0, "nothing is stored");
  } finally {
    await context.close();
  }

  // The source itself holds no outside addresses or network/storage calls.
  for (const file of ["index.html", "style.css", "tips.js", "app.js"]) {
    const source = readFileSync(join(root, file), "utf8");
    assert.doesNotMatch(source, /https?:\/\//i, `${file} has no outside address`);
    assert.doesNotMatch(
      source,
      /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB)\b|document\.cookie/,
      `${file} makes no network or storage calls`
    );
  }
});

test("screen-fit: every tip fits phone and desktop widths with no horizontal scrolling", async () => {
  const widths = [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1920, height: 1080 }
  ];
  for (const viewport of widths) {
    const { page, context } = await newPage(viewport);
    try {
      await page.goto(pageUrl);
      const tips = await page.evaluate(() => window.TIPS);
      // Includes the longest tip, since every tip is shown in turn.
      for (let i = 0; i < tips.length; i++) {
        await openWith(page, valueFor(i, tips.length), true);
        const label = `${viewport.width}px, tip ${i}`;
        const metrics = await page.evaluate(() => {
          const box = document.getElementById("tip").getBoundingClientRect();
          return {
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
            bodyScrollWidth: document.body.scrollWidth,
            left: box.left,
            right: box.right,
            width: box.width
          };
        });
        assert.ok(metrics.scrollWidth <= metrics.clientWidth, `${label}: page has no horizontal overflow`);
        assert.ok(metrics.bodyScrollWidth <= metrics.clientWidth, `${label}: body has no horizontal overflow`);
        assert.ok(metrics.left >= 0 && metrics.right <= metrics.clientWidth, `${label}: tip sits inside the screen`);
        assert.ok(metrics.width > 0, `${label}: tip has size`);
        assert.ok(await page.locator("#tip").isVisible(), `${label}: tip is visible`);
      }
    } finally {
      await context.close();
    }
  }
});

test("footer-year: a small footer below the tip shows the current year and fits every width", async () => {
  const viewports = [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 1280, height: 800 },
    { width: 1920, height: 1080 }
  ];
  for (const viewport of viewports) {
    const { page, context } = await newPage(viewport);
    try {
      await page.goto(pageUrl);
      const label = `${viewport.width}px`;
      const footer = page.locator("footer");
      assert.equal(await footer.count(), 1, `${label}: one footer exists`);
      assert.ok(await footer.isVisible(), `${label}: footer is visible`);

      const text = (await footer.textContent()).replace(/\s+/g, " ").trim();
      const year = await page.evaluate(() => new Date().getFullYear());
      assert.equal(text, `© ${year}. Tips are chosen at random.`, `${label}: footer shows the current year`);

      const metrics = await page.evaluate(() => {
        const tip = document.getElementById("tip").getBoundingClientRect();
        const foot = document.querySelector("footer").getBoundingClientRect();
        const tipStyle = getComputedStyle(document.getElementById("tip"));
        const footStyle = getComputedStyle(document.querySelector("footer"));
        return {
          tipBottom: tip.bottom,
          footTop: foot.top,
          footLeft: foot.left,
          footRight: foot.right,
          tipFont: parseFloat(tipStyle.fontSize),
          footFont: parseFloat(footStyle.fontSize),
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth
        };
      });
      assert.ok(metrics.footTop >= metrics.tipBottom, `${label}: footer sits below the tip`);
      assert.ok(metrics.footFont < metrics.tipFont, `${label}: footer text is smaller than the tip`);
      assert.ok(metrics.footLeft >= 0 && metrics.footRight <= metrics.clientWidth, `${label}: footer sits inside the screen`);
      assert.ok(metrics.scrollWidth <= metrics.clientWidth, `${label}: no horizontal overflow`);
      assert.ok((await page.locator("#tip").textContent()).trim().length > 0, `${label}: tip still shows`);
    } finally {
      await context.close();
    }
  }

  // The year follows the visitor's clock rather than being written into the files.
  const { page, context } = await newPage();
  try {
    await context.clock.install({ time: new Date("2031-06-15T12:00:00Z") });
    await page.goto(pageUrl);
    assert.equal((await page.locator("footer").textContent()).replace(/\s+/g, " ").trim(), "© 2031. Tips are chosen at random.");
  } finally {
    await context.close();
  }
  assert.doesNotMatch(readFileSync(join(root, "index.html"), "utf8"), /(19|20)\d\d/, "index.html has no hard-coded year");
});

test("page-heading-shown: one visible h1 reads Daily coding tip above the tip", async () => {
  const { page, context } = await newPage();
  try {
    await page.goto(pageUrl);
    const h1 = page.locator("h1");
    assert.equal(await h1.count(), 1, "exactly one h1");
    assert.equal((await h1.textContent()).trim(), "Daily coding tip");
    assert.ok(await h1.isVisible(), "heading is visible");
    const m = await page.evaluate(() => ({
      h1Bottom: document.querySelector("h1").getBoundingClientRect().bottom,
      tipTop: document.getElementById("tip").getBoundingClientRect().top
    }));
    assert.ok(m.h1Bottom <= m.tipTop, "heading sits above the tip");
  } finally {
    await context.close();
  }
});

test("page-heading-tip-footer: the tip and the year footer still work", async () => {
  const { page, context } = await newPage();
  try {
    await page.goto(pageUrl);
    const tips = await page.evaluate(() => window.TIPS);
    const shown = (await page.locator("#tip").textContent()).trim();
    assert.ok(tips.includes(shown), "a bundled tip is shown");
    assert.ok(await page.locator("#tip").isVisible(), "tip is visible");
    const year = await page.evaluate(() => new Date().getFullYear());
    assert.equal((await page.locator("footer").textContent()).replace(/\s+/g, " ").trim(), `© ${year}. Tips are chosen at random.`);
  } finally {
    await context.close();
  }
});

test("page-heading-fit: heading, tip and footer fit every width with no horizontal scrolling", async () => {
  const sizes = [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1920, height: 1080 }
  ];
  for (const viewport of sizes) {
    const { page, context } = await newPage(viewport);
    try {
      await page.goto(pageUrl);
      const m = await page.evaluate(() => {
        const rect = (sel) => {
          const r = document.querySelector(sel).getBoundingClientRect();
          return { left: r.left, right: r.right, width: r.width };
        };
        return {
          parts: [rect("h1"), rect("#tip"), rect("footer")],
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth
        };
      });
      const label = `${viewport.width}px`;
      assert.ok(m.scrollWidth <= m.clientWidth, `${label}: no horizontal overflow`);
      for (const p of m.parts) {
        assert.ok(p.width > 0, `${label}: part has size`);
        assert.ok(p.left >= 0 && p.right <= m.clientWidth, `${label}: part sits inside the screen`);
      }
      assert.ok(await page.locator("h1").isVisible(), `${label}: heading is visible`);
      assert.ok(await page.locator("footer").isVisible(), `${label}: footer is visible`);
    } finally {
      await context.close();
    }
  }
});

test("tip-count: a Tip N of M line appears once under the tip, matches it and fits every width", async () => {
  const sizes = [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1920, height: 1080 }
  ];
  for (const viewport of sizes) {
    const { page, context } = await newPage(viewport);
    try {
      await page.goto(pageUrl);
      const tips = await page.evaluate(() => window.TIPS);
      for (let i = 0; i < tips.length; i++) {
        await openWith(page, valueFor(i, tips.length), true);
        const label = `${viewport.width}px, tip ${i}`;
        const m = await page.evaluate(() => {
          const tip = document.getElementById("tip");
          // The weekday line (day-of-week) sits directly under the tip; this line follows it.
          const day = tip.nextElementSibling;
          const next = day.nextElementSibling;
          const r = next.getBoundingClientRect();
          return {
            id: next.id,
            dayId: day.id,
            tag: next.tagName,
            text: next.textContent.trim(),
            buttonFollows: next.nextElementSibling?.id,
            hintFollows: next.nextElementSibling?.nextElementSibling?.textContent.trim(),
            occurrences: document.body.innerText.split(/Tip \d+ of \d+/).length - 1,
            tipBottom: tip.getBoundingClientRect().bottom,
            top: r.top,
            left: r.left,
            right: r.right,
            width: r.width,
            fontSize: parseFloat(getComputedStyle(next).fontSize),
            tipFont: parseFloat(getComputedStyle(tip).fontSize),
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth
          };
        });
        assert.equal(m.dayId, "day-of-week", `${label}: the weekday line directly follows the tip`);
        assert.equal(m.id, "tip-count", `${label}: the line follows the weekday line`);
        assert.equal(m.tag, "P", `${label}: it is a paragraph`);
        assert.equal(m.text, `Tip ${i + 1} of ${tips.length}`, `${label}: position and total match`);
        assert.equal(m.occurrences, 1, `${label}: line appears once`);
        assert.equal(m.buttonFollows, "show-another", `${label}: the button comes after the line`);
        assert.equal(m.hintFollows, "Press the button or reload the page for another tip.", `${label}: hint comes after the button`);
        assert.ok(m.tipBottom <= m.top, `${label}: line sits under the tip`);
        assert.ok(m.fontSize < m.tipFont, `${label}: line is smaller than the tip`);
        assert.ok(m.width > 0 && m.left >= 0 && m.right <= m.clientWidth, `${label}: line sits inside the screen`);
        assert.ok(m.scrollWidth <= m.clientWidth, `${label}: no horizontal overflow`);
        assert.ok(await page.locator("#tip-count").isVisible(), `${label}: line is visible`);
      }
    } finally {
      await context.close();
    }
  }
});

test("tagline: One new tip every day. appears once, directly under the heading, and fits every width", async () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.equal(html.split("One new tip every day.").length - 1, 1, "sentence appears once in index.html");
  const sizes = [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1920, height: 1080 }
  ];
  for (const viewport of sizes) {
    const { page, context } = await newPage(viewport);
    try {
      await page.goto(pageUrl);
      const label = `${viewport.width}px`;
      const m = await page.evaluate(() => {
        const h1 = document.querySelector("h1");
        const next = h1.nextElementSibling;
        const tip = document.getElementById("tip");
        const r = next.getBoundingClientRect();
        return {
          tag: next.tagName,
          text: next.textContent.trim(),
          dateBeforeTip: next.nextElementSibling?.id === "today-date" && next.nextElementSibling.nextElementSibling === tip,
          count: [...document.body.querySelectorAll("*")].filter(
            (el) => el.children.length === 0 && el.textContent.includes("One new tip every day.")
          ).length,
          h1Bottom: h1.getBoundingClientRect().bottom,
          top: r.top,
          bottom: r.bottom,
          left: r.left,
          right: r.right,
          tipTop: tip.getBoundingClientRect().top,
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth
        };
      });
      assert.equal(m.tag, "P", `${label}: a paragraph follows the heading`);
      assert.equal(m.text, "One new tip every day.", `${label}: exact sentence under the heading`);
      assert.ok(m.dateBeforeTip, `${label}: the date and then the tip follow the sentence`);
      assert.equal(m.count, 1, `${label}: sentence shown once`);
      assert.ok(m.h1Bottom <= m.top && m.bottom <= m.tipTop, `${label}: between heading and tip`);
      assert.ok(m.left >= 0 && m.right <= m.clientWidth, `${label}: sentence sits inside the screen`);
      assert.ok(m.scrollWidth <= m.clientWidth, `${label}: no horizontal overflow`);
      assert.ok(await page.locator("p.tagline").isVisible(), `${label}: sentence is visible`);
      assert.ok((await page.locator("#tip").textContent()).trim().length > 0, `${label}: tip still shows`);
    } finally {
      await context.close();
    }
  }
});

test("day-of-week: today's weekday shows once in small grey text under the tip and fits every width", async () => {
  const sizes = [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1920, height: 1080 }
  ];
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  for (const viewport of sizes) {
    const { page, context } = await newPage(viewport);
    try {
      await page.goto(pageUrl);
      const label = `${viewport.width}px`;
      const m = await page.evaluate(() => {
        const tip = document.getElementById("tip");
        const day = tip.nextElementSibling;
        const countLine = day.nextElementSibling;
        const r = day.getBoundingClientRect();
        const style = getComputedStyle(day);
        return {
          countId: countLine.id,
          id: day.id,
          tag: day.tagName,
          text: day.textContent.trim(),
          expected: new Date().toLocaleDateString("en-US", { weekday: "long" }),
          buttonFollows: countLine.nextElementSibling?.id,
          hintFollows: countLine.nextElementSibling?.nextElementSibling?.textContent.trim(),
          occurrences: document.querySelectorAll("#day-of-week, .day-of-week").length,
          tipBottom: tip.getBoundingClientRect().bottom,
          top: r.top,
          left: r.left,
          right: r.right,
          width: r.width,
          color: style.color,
          mutedColor: getComputedStyle(countLine).color,
          fontSize: parseFloat(style.fontSize),
          tipFont: parseFloat(getComputedStyle(tip).fontSize),
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth
        };
      });
      assert.equal(m.occurrences, 1, `${label}: exactly one weekday line`);
      assert.equal(m.id, "day-of-week", `${label}: the weekday line is directly under the tip (tip.nextElementSibling)`);
      assert.equal(m.countId, "tip-count", `${label}: the Tip number line comes after the weekday line`);
      assert.equal(m.tag, "P", `${label}: it is a paragraph`);
      assert.ok(names.includes(m.text), `${label}: shows an English weekday name`);
      assert.equal(m.text, m.expected, `${label}: equals today's weekday`);
      assert.equal(m.buttonFollows, "show-another", `${label}: the button comes after the Tip number line`);
      assert.equal(m.hintFollows, "Press the button or reload the page for another tip.", `${label}: hint comes after the button`);
      assert.ok(m.tipBottom <= m.top, `${label}: line sits under the tip`);
      assert.ok(m.fontSize < m.tipFont, `${label}: line is smaller than the tip`);
      assert.equal(m.color, m.mutedColor, `${label}: line uses the muted grey of the other small lines`);
      assert.ok(m.width > 0 && m.left >= 0 && m.right <= m.clientWidth, `${label}: line sits inside the screen`);
      assert.ok(m.scrollWidth <= m.clientWidth, `${label}: no horizontal overflow`);
      assert.ok(await page.locator("#day-of-week").isVisible(), `${label}: line is visible`);
    } finally {
      await context.close();
    }
  }

  // The weekday follows the visitor's own clock: 2031-06-15 is a Sunday, 2031-06-18 a Wednesday.
  for (const [iso, name] of [["2031-06-15T12:00:00Z", "Sunday"], ["2031-06-18T12:00:00Z", "Wednesday"]]) {
    const context = await browser.newContext({ timezoneId: "UTC" });
    try {
      await context.clock.install({ time: new Date(iso) });
      const page = await context.newPage();
      await page.goto(pageUrl);
      assert.equal((await page.locator("#day-of-week").textContent()).trim(), name);
    } finally {
      await context.close();
    }
  }
});
