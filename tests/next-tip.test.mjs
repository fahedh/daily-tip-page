import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pickNextTipIndex = require("../pick-tip.js").pickNextTipIndex;

// Random values that include the edges: 0, just above 0, just below 1.
const randoms = [0, Number.MIN_VALUE, 1e-12, 0.1, 0.25, 0.3333, 0.5, 0.6667, 0.75, 0.9, 1 - 1e-9, 1 - Number.EPSILON];

test("next-tip: the result is never the current index, for any random value", () => {
  for (const count of [2, 3, 4, 5, 10]) {
    for (let current = 0; current < count; current++) {
      for (const r of randoms) {
        const next = pickNextTipIndex(count, current, () => r);
        assert.ok(Number.isInteger(next), `integer for count ${count}, current ${current}, random ${r}`);
        assert.ok(next >= 0 && next < count, `in range for count ${count}, current ${current}, random ${r}`);
        assert.notEqual(next, current, `differs for count ${count}, current ${current}, random ${r}`);
      }
      for (let i = 0; i < 2000; i++) {
        const next = pickNextTipIndex(count, current, Math.random);
        assert.ok(next >= 0 && next < count && next !== current);
      }
    }
  }
});

test("next-tip: every other index can be reached", () => {
  for (const count of [2, 3, 4, 7]) {
    for (let current = 0; current < count; current++) {
      const seen = new Set();
      const steps = 1000;
      for (let i = 0; i < steps; i++) {
        seen.add(pickNextTipIndex(count, current, () => i / steps));
      }
      const expected = [...Array(count).keys()].filter((n) => n !== current);
      assert.deepEqual([...seen].sort((a, b) => a - b), expected, `count ${count}, current ${current}`);
    }
  }
});

test("next-tip: with fewer than 2 tips it returns currentIndex without error", () => {
  assert.equal(pickNextTipIndex(1, 0, Math.random), 0);
  assert.equal(pickNextTipIndex(0, 0, Math.random), 0);
  assert.equal(pickNextTipIndex(0, 3, () => 0.5), 3);
});

test("next-tip: module.exports works as the function itself too", () => {
  assert.equal(require("../pick-tip.js"), pickNextTipIndex);
});
