import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("footer-random-note: 'Tips are chosen at random.' is inside the footer, after the year", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const sentence = "Tips are chosen at random.";

  assert.equal(html.split(sentence).length - 1, 1, "sentence appears once in index.html");

  const match = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i);
  assert.ok(match, "index.html has a footer element");
  const footer = match[1];

  const sentenceAt = footer.indexOf(sentence);
  assert.ok(sentenceAt >= 0, "sentence is inside the footer element");

  const yearMatch = footer.match(/id="year"[^>]*>\s*<\/span>/);
  assert.ok(yearMatch, "footer holds the year element");
  const yearEnd = yearMatch.index + yearMatch[0].length;
  assert.ok(sentenceAt >= yearEnd, "sentence comes after the year");
});
