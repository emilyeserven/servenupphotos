import assert from "node:assert/strict";
import { test } from "node:test";
import { photoPixels } from "#utils/print-dpi";

test("the photo's pixel size comes from its JSON", () => {
  assert.deepEqual(photoPixels({ width: 4000, height: 3000 }), { width: 4000, height: 3000 });
  assert.equal(photoPixels({ width: "4000" }), null);
  assert.equal(photoPixels(null), null);
});
