import assert from "node:assert/strict";
import { test } from "node:test";
import { photoIdOf } from "#utils/photo-id";

test("reads a photo's ID, or none without a numeric one", () => {
  assert.equal(photoIdOf({ data: { id: 7 } }), 7);
  assert.equal(photoIdOf({ data: {} }), undefined);
});
