import assert from "node:assert/strict";
import { test } from "node:test";
import { bookViewerPhotos } from "#routes/books/$id/-utils/book-viewer-photos";
import type { ViewerView } from "#routes/books/$id/-utils/book-viewer-views";
import type { BookPage } from "@servenup/books-shared/src/utils/photo-book";

/** A page placing these photo paths, in this order. */
function page(id: string, paths: string[]): BookPage {
  return {
    id,
    name: id,
    layout: "full",
    title: null,
    slots: paths.map((photo) => ({ photo, caption: null })),
  } as BookPage;
}

/** Each path's photo file is the photo with the number in its name, such as `p3.json` for photo 3. */
const files = (path: string) =>
  path === "missing.json" ? undefined : { id: Number(path.replace(/\D/g, "")) };

test("a book's photos come in the order its pages place them, each with the view it's on", () => {
  const views: ViewerView[] = [
    { kind: "front" },
    {
      kind: "spread",
      pages: [page("a", ["p1.json"]), page("b", ["p2.json", "p3.json"])],
      first: 0,
    },
    { kind: "page", page: page("c", ["p4.json"]), number: 3 },
    { kind: "back" },
  ];
  assert.deepEqual(bookViewerPhotos(views, files), [
    { id: 1, view: 1 },
    { id: 2, view: 1 },
    { id: 3, view: 1 },
    { id: 4, view: 2 },
  ]);
});

test("a photo placed twice is kept at its first place, and empty or missing places are left out", () => {
  const views: ViewerView[] = [
    { kind: "page", page: page("a", ["", "p5.json", "missing.json"]), number: 1 },
    { kind: "page", page: page("b", ["p5.json", "p6.json"]), number: 2 },
  ];
  assert.deepEqual(bookViewerPhotos(views, files), [
    { id: 5, view: 0 },
    { id: 6, view: 1 },
  ]);
});
