import assert from "node:assert/strict";
import { test } from "node:test";
import { withFacesMark } from "#utils/face-boxes";

test("every version's URL is marked, keeping the crop mark", () => {
  const images = {
    key: "photos/a.jpg",
    full: "https://cdn/photos/a.jpg",
    small: "https://cdn/photos/a-small.webp",
    thumbnail: "https://cdn/photos/a-thumbnail.webp?crop=1,2,300",
    thumbnailcrop: { x: 1, y: 2, size: 300, outputSize: 500 },
  };
  const marked = withFacesMark(images, "abc");
  assert.equal(marked.small, "https://cdn/photos/a-small.webp?faces=abc");
  assert.equal(marked.thumbnail, "https://cdn/photos/a-thumbnail.webp?crop=1,2,300&faces=abc");
  assert.equal(marked.full, images.full);
  assert.equal(marked.key, images.key);
  assert.equal(withFacesMark(marked, "def").small, "https://cdn/photos/a-small.webp?faces=def");
});
