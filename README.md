# daily-tip-page
A small static page that shows one random coding tip each time you open it." Choose the smallest plan size.

Open the page: open `index.html` in a browser, or run `node scripts/serve.mjs` and visit http://127.0.0.1:8000/.

## Tests

Run all tests with `npm test` (run `npm install` once first; the page tests use Playwright and a Chromium browser).

- `tests/page.test.mjs`: opens the page in a browser and checks the random tip, plain static files with no outside requests, no horizontal scrolling on phone and desktop widths, the heading, tagline, the day of the week line directly under the tip, the tip number line and year footer.
- `tests/publish.test.mjs`: checks the GitHub Pages upload list targets the saved destination and holds exactly the public site files the page needs.
- `tests/next-tip.test.mjs`: checks that "Show another tip" always picks a different tip and can reach every other tip.
- `tests/footer.test.mjs`: checks that "Tips are chosen at random." appears once in the footer, after the year.
- `tests/footer-line.test.mjs`: checks that "A new tip every day" appears once in the footer, below the tip, with no horizontal scrolling at 375px and 1280px.
- `tests/tip-size.test.mjs`: checks the tip is about 1.15x larger at 1280px, unchanged at 390px, and the longest tip has no horizontal scrolling at both widths.
