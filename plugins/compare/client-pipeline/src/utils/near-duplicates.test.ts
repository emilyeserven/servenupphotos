import assert from "node:assert/strict";
import { test } from "node:test";
import { nearDuplicatesOf } from "#utils/near-duplicates";

test("reads the group a saved photo was put in", () => {
  assert.deepEqual(
    nearDuplicatesOf({ compare: { id: "boats", group: "Boats", photos: [1, 2], changes: [] } }),
    {
      id: "boats",
      group: "Boats",
      photos: [1, 2],
    },
  );
});

test("reads nothing when the plugin answered nothing or something else", () => {
  assert.equal(nearDuplicatesOf(undefined), undefined);
  assert.equal(nearDuplicatesOf({}), undefined);
  assert.equal(nearDuplicatesOf({ compare: { group: 3, photos: [] } }), undefined);
  assert.equal(nearDuplicatesOf({ compare: { group: "Boats" } }), undefined);
});
