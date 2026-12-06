import assert from "node:assert/strict";
import { test } from "node:test";
import type { CombinedData, CombinedFile } from "#queries/photos";
import { withListedGroups, withoutListedGroups } from "#utils/listed-groups";

const file = (data: unknown[]): CombinedFile => ({
  path: "",
  found: true,
  count: data.length,
  data,
});

/**
 * Combined lists with only photos, albums, tags, genres and the photos' places in them, which is all
 * withListedGroups reads.
 */
function lists(
  photos: unknown[],
  albums: unknown[],
  tags: unknown[],
  genres: unknown[],
  places: unknown[] = [],
) {
  return {
    photos: file(photos),
    albums: file(albums),
    tags: file(tags),
    genres: file(genres),
    placesphotos: file(places),
  } as unknown as CombinedData["base"];
}

test("withListedGroups gives each photo the albums, tags and genres whose files list it, at each ref", () => {
  const data = {
    repo: "",
    folder: "",
    base: {
      ...lists(
        [{ id: 1 }, { id: 2 }],
        [{ id: "japan", photos: [1, 2] }],
        [{ id: "night", photos: [2] }],
        [{ id: "street", photos: [1] }],
        [{ id: 2, places: [{ relation: "in", id: "seoul-station" }] }],
      ),
      branch: "main",
    },
    head: null,
  } as CombinedData;
  const photos = withListedGroups(data).base.photos.data;
  assert.deepEqual(photos, [
    { id: 1, albums: ["japan"], tags: [], genres: ["street"], places: [] },
    {
      id: 2,
      albums: ["japan"],
      tags: ["night"],
      genres: [],
      places: [{ relation: "in", id: "seoul-station" }],
    },
  ]);
});

test("withoutListedGroups takes the albums, tags, genres and places back out of a photo file", () => {
  assert.deepEqual(
    withoutListedGroups({
      id: 1,
      genres: ["street"],
      tags: [],
      places: [],
      albums: [],
      title: "B",
    }),
    { id: 1, title: "B" },
  );
  assert.equal(withoutListedGroups(undefined), undefined);
});
