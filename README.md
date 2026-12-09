# daily-tip-page
A small static page that shows one random coding tip each time you open it." Choose the smallest plan size.

Open the page: open `index.html` in a browser, or run `node scripts/serve.mjs` and visit http://127.0.0.1:8000/.

## Tests

Run all tests with `npm test` (run `npm install` once first; the page tests use Playwright and a Chromium browser).

- `tests/page.test.mjs`: opens the page in a browser and checks the random tip, plain static files with no outside requests, no horizontal scrolling on phone and desktop widths, the heading, tagline, the day of the week line directly under the tip, the tip number line and year footer.
- `tests/publish.test.mjs`: checks the GitHub Pages upload list targets the saved destination and holds exactly the public site files the page needs.
- `tests/next-tip.test.mjs`: checks that "Show another tip" always picks a different tip and can reach every other tip.
- `tests/previous-tip.test.mjs`: clicks the real "Show another tip" and "Previous tip" buttons at phone and desktop widths: Previous is disabled on a fresh page, goes back tip by tip, keeps "Tip N of M" in step, and "Show another tip" still shows a different tip afterwards.
- `tests/footer.test.mjs`: checks that "Tips are chosen at random." appears once in the footer, after the year.
