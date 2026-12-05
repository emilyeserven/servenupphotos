import assert from "node:assert/strict";
import { test } from "node:test";
import { arrowStep } from "#utils/arrow-step";

/** The step for a key press, with no other modifier held. */
function press(key: string, shiftKey = false) {
  return arrowStep({ key, shiftKey, altKey: false, ctrlKey: false, metaKey: false });
}

test("steps with the bare left and right arrow keys only", () => {
  assert.equal(press("ArrowLeft"), -1);
  assert.equal(press("ArrowRight"), 1);
  assert.equal(press("ArrowRight", true), 0);
  assert.equal(press("ArrowUp"), 0);
});
