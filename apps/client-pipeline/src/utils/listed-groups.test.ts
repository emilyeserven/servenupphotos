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
 * Combined lists with only photos, albums, tags, genres and the photos' places, custom lenses and spotlight focus points in
 * them, which is all withListedGroups reads.
 */
function lists(
  photos: unknown[],
  albums: unknown[],
  tags: unknown[],
  genres: unknown[],
  places: unknown[] = [],
  lenses: unknown[] = [],
  spotlights: unknown[] = [],
) {
  return {
    photos: file(photos),
    albums: file(albums),
    tags: file(tags),
    genres: file(genres),
    placesphotos: file(places),
    lensesphotos: file(lenses),
    sitespotlight: file(spotlights),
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
        [{ id: 1, customLens: "ttartisan-50" }],
        [{ id: 2, spotlight: { focus: { x: 30, y: 70 }, placement: null, zones: {} } }],
      ),
      branch: "main",
    },
    head: null,
  } as CombinedData;
  const photos = withListedGroups(data).base.photos.data;
  assert.deepEqual(photos, [
    {
      id: 1,
      albums: ["japan"],
      tags: [],
      genres: ["street"],
      customLens: "ttartisan-50",
      places: [],
      spotlight: null,
    },
    {
      id: 2,
      albums: ["japan"],
      tags: ["night"],
      genres: [],
      customLens: null,
      places: [{ relation: "in", id: "seoul-station" }],
      spotlight: { focus: { x: 30, y: 70 }, placement: null, zones: {} },
    },
  ]);
});

test("withoutListedGroups takes the albums, tags, genres, places, custom lens and spotlight focus points back out of a photo file", () => {
  assert.deepEqual(
    withoutListedGroups({
      id: 1,
      genres: ["street"],
      tags: [],
      places: [],
      customLens: null,
      spotlight: null,
      albums: [],
      title: "B",
    }),
    { id: 1, title: "B" },
  );
  assert.equal(withoutListedGroups(undefined), undefined);
});
