import assert from "node:assert/strict";
import { test } from "node:test";
import { splitGroups } from "#utils/map-groups";

/** A photo on the map, at a spot. */
function photo(id: number, latitude: number, longitude: number, approximatePosition = false) {
  return { id, latitude, longitude, approximatePosition };
}

const photos = [photo(1, 10, 20), photo(2, 12, 22), photo(3, 50, 50), photo(4, 0, 0, true)];

/** A group kept by the "photo-sets" test plugin. */
function group(id: string, ids: number[]) {
  return { plugin: "photo-sets", id, name: id.toUpperCase(), photos: ids };
}

test("draws a group's photos as one marker in their middle, leaving the rest loose", () => {
  const { groups, loose } = splitGroups(photos, [group("a", [2, 1])]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0]!.plugin, "photo-sets");
  assert.deepEqual(
    groups[0]!.photos.map((p) => p.id),
    [2, 1],
  );
  assert.equal(groups[0]!.latitude, 11);
  assert.equal(groups[0]!.longitude, 21);
  assert.equal(groups[0]!.approximate, false);
  assert.deepEqual(
    loose.map((p) => p.id),
    [3, 4],
  );
});

test("leaves a group with fewer than two photos on the map as loose photos", () => {
  const { groups, loose } = splitGroups(photos, [group("a", [3, 99])]);
  assert.equal(groups.length, 0);
  assert.equal(loose.length, 4);
});

test("puts a photo in two groups in the first only", () => {
  const { groups } = splitGroups(photos, [group("a", [1, 2]), group("b", [2, 3, 4])]);
  assert.deepEqual(
    groups.map((g) => g.photos.map((p) => p.id)),
    [
      [1, 2],
      [3, 4],
    ],
  );
});

test("leaves every photo loose with no groups, as when no plugin keeps any", () => {
  const { groups, loose } = splitGroups(photos, []);
  assert.equal(groups.length, 0);
  assert.equal(loose.length, 4);
});
