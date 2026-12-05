import assert from "node:assert/strict";
import { test } from "node:test";
import { type GearFile, gearFileIn } from "#utils/gear-files";

const xt5: GearFile = {
  id: "x-t5",
  kind: "camera",
  name: "Fujifilm X-T5",
  image: "",
  description: "Mine",
};

test("a camera's gear file is found by its name, ignoring case, and only for its kind", () => {
  assert.equal(gearFileIn([xt5], "camera", "fujifilm x-t5"), xt5);
  assert.equal(gearFileIn([xt5], "lens", "Fujifilm X-T5"), undefined);
  assert.equal(gearFileIn([], "camera", "Fujifilm X-T5"), undefined);
});
