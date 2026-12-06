import assert from "node:assert/strict";
import { test } from "node:test";
import { isSmartAlbumFile, smartAlbumsOf } from "#utils/smart-album-files";

test("isSmartAlbumFile takes an album ID with an object of rules", () => {
  assert.equal(isSmartAlbumFile({ id: "night", rules: { tag: "night" } }), true);
  assert.equal(isSmartAlbumFile({ id: "night", rules: ["night"] }), false);
  assert.equal(isSmartAlbumFile({ id: 3, rules: {} }), false);
  assert.equal(isSmartAlbumFile(null), false);
});

test("smartAlbumsOf leaves out files whose album is gone or that have no rule", () => {
  const files = [
    { id: "night", rules: { tag: ["night"] } },
    { id: "gone", rules: { tag: ["night"] } },
    { id: "empty", rules: {} },
  ];
  assert.deepEqual(
    smartAlbumsOf(files, new Set(["night", "empty"])).map(({ id }) => id),
    ["night"],
  );
});
