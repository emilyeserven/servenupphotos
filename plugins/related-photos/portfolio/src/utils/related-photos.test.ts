import assert from "node:assert/strict";
import { test } from "node:test";
import { relatedById, relatedPhotos } from "#utils/related-photos";

test("relatedPhotos lists the picks first, with their notes, then the found ones not picked", () => {
  assert.deepEqual(
    relatedPhotos({ id: 1, picked: [4, 3], notes: { "4": " Night " }, similar: [3, 2] }),
    [
      { id: 4, note: "Night" },
      { id: 3, note: null },
      { id: 2, note: null },
    ],
  );
});

test("relatedPhotos of a file missing its lists is empty", () => {
  assert.deepEqual(relatedPhotos({ id: 1 }), []);
});

test("relatedById keys each photo's related photos by its ID", () => {
  const byId = relatedById([{ id: 7, similar: [8] }]);
  assert.deepEqual(byId.get(7), [{ id: 8, note: null }]);
  assert.equal(byId.get(8), undefined);
});
