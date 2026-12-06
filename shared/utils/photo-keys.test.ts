import assert from "node:assert/strict";
import { test } from "node:test";
import { withPhotoKey } from "#utils/photo-keys";

test("withPhotoKey gives each photo its value from the file with its ID, or an empty list", () => {
  const places = [{ relation: "in", id: "seoul-station" }];
  assert.deepEqual(withPhotoKey([{ id: 1 }, { id: 2 }, {}], [{ id: 1, places }], "places"), [
    { id: 1, places },
    { id: 2, places: [] },
    { places: [] },
  ]);
});
