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

/** Combined lists with only photos and genres in them, which is all withListedGroups reads. */
function lists(photos: unknown[], genres: unknown[]) {
  return { photos: file(photos), genres: file(genres) } as unknown as CombinedData["base"];
}

test("withListedGroups gives each photo the genres whose files list it, at each ref", () => {
  const data = {
    repo: "",
    folder: "",
    base: { ...lists([{ id: 1 }, { id: 2 }], [{ id: "street", photos: [1] }]), branch: "main" },
    head: null,
  } as CombinedData;
  const photos = withListedGroups(data).base.photos.data;
  assert.deepEqual(photos, [
    { id: 1, genres: ["street"] },
    { id: 2, genres: [] },
  ]);
});

test("withoutListedGroups takes the genres back out of a photo file", () => {
  assert.deepEqual(withoutListedGroups({ id: 1, genres: ["street"], tags: [] }), {
    id: 1,
    tags: [],
  });
  assert.equal(withoutListedGroups(undefined), undefined);
});
