import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { autogroupPhotos, autogroupSheetPhotos, photoFinder } from "#utils/compare-autogroup";
import type { ComparePhoto } from "#utils/compare-groups";

const photo = (name: string, data: Record<string, unknown> = {}): ComparePhoto => ({
  file: { path: `photos/${name}.json`, status: "modified", fileUrl: "", photoName: `${name}.jpg` },
  data: { title: `Title ${name}`, images: { small: `https://cdn/${name}-small.webp` }, ...data },
  fromGallery: false,
});

const photos = [
  photo("c", { id: 3, createDate: "2024:05:01 10:00:03" }),
  photo("a", { id: 1, createDate: "2024:05:01 10:00:01" }),
  photo("draft", { id: 4, title: "", createDate: "2024:05:01 09:00:00" }),
  photo("gone", { id: 5 }),
  photo("noimage", { id: 6, images: {} }),
];

const keys = (list: { key: string }[]) => list.map((entry) => entry.key);

describe("autogroupPhotos", () => {
  it("lists every photo with an image, oldest first, leaving out hidden ones", () => {
    const listed = autogroupPhotos(photos, { scope: "all", hidden: new Set([5]) });
    assert.deepEqual(keys(listed), ["draft", "a", "c"]);
  });

  it("lists only the drafts", () => {
    assert.deepEqual(keys(autogroupPhotos(photos, { scope: "drafts" })), ["draft"]);
  });

  it("reads when each photo was taken, the custom date first", () => {
    const [entry] = autogroupPhotos(
      [photo("x", { createDate: "2024:05:01 10:00:01", customCreateDate: "2023-01-02T03:04:05" })],
      { scope: "all" },
    );
    assert.equal(entry?.takenAt, "2023-01-02 03:04:05");
  });
});

describe("autogroupSheetPhotos", () => {
  it("labels each tile with the photo's name", () => {
    const listed = autogroupPhotos(photos, { scope: "all", hidden: new Set([5]) });
    assert.deepEqual(
      autogroupSheetPhotos(listed).map((p) => p.label),
      ["draft", "a", "c"],
    );
  });
});

describe("photoFinder", () => {
  it("finds a photo by its JSON file's name or its original file's name", () => {
    const find = photoFinder(autogroupPhotos(photos, { scope: "all" }));
    assert.equal(find("a")?.key, "a");
    assert.equal(find("c.jpg")?.key, "c");
  });
});
