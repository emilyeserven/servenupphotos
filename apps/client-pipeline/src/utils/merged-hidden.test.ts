import assert from "node:assert/strict";
import { test } from "node:test";
import { mergedHidden } from "#utils/merged-hidden";

test("hides no photo without a plugin's set, keeps one set as it is, and joins several", () => {
  assert.equal(mergedHidden([]).size, 0);
  const one = new Set([3]);
  assert.equal(mergedHidden([one]), one);
  assert.deepEqual([...mergedHidden([one, new Set([4, 3])])].toSorted(), [3, 4]);
});
