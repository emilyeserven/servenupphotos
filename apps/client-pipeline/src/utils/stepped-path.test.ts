import assert from "node:assert/strict";
import { test } from "node:test";
import { steppedPath } from "#utils/stepped-path";

test("stepping goes round the group", () => {
  const paths = ["a", "b", "c"];
  assert.equal(steppedPath(paths, "a", 1), "b");
  assert.equal(steppedPath(paths, "c", 1), "a");
  assert.equal(steppedPath(paths, "a", -1), "c");
  assert.equal(steppedPath(paths, "z", 1), "z");
});
