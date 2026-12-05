import assert from "node:assert/strict";
import { test } from "node:test";
import {
  singlePageViews,
  viewAt,
  viewerViews,
  viewLabel,
  viewSides,
} from "#routes/books/$id/-utils/book-viewer-views";
import type { BookPage, PhotoBook } from "@servenup/books-shared/src/utils/photo-book";

/** A page with one empty photo place. */
function page(id: string): BookPage {
  return { id, name: id, layout: "full", title: null, slots: [{ photo: "", caption: null }] };
}

/** A book with these pages, in this order. */
function book(ids: string[], pages = ids.map(page)): PhotoBook {
  return { id: "b", name: "B", pages, order: ids } as unknown as PhotoBook;
}

test("a book opens on its front cover, then its pages two at a time, and ends on its back cover", () => {
  const views = viewerViews(book(["a", "b", "c"]));
  assert.deepEqual(views.map(viewLabel), [
    "Front cover",
    "Page 1",
    "Pages 2–3",
    "Page 4",
    "Back cover",
  ]);
});

test("a book without pages is only its covers", () => {
  assert.deepEqual(viewerViews(book([])).map(viewLabel), ["Front cover", "Back cover"]);
});

test("the address's view is kept only when the book has it", () => {
  assert.equal(viewAt(2, 5), 2);
  assert.equal(viewAt(undefined, 5), 0);
  assert.equal(viewAt(5, 5), 0);
  assert.equal(viewAt(1.5, 5), 0);
  assert.equal(viewAt(-1, 5), 0);
});

test("under each side of a view is its page's number, or which cover it is", () => {
  const sides = viewerViews(book(["a", "b", "c"])).map(viewSides);
  assert.deepEqual(sides, [
    { left: null, right: "Front cover" },
    { left: null, right: "1" },
    { left: "2", right: "3" },
    { left: "4", right: null },
    { left: "Back cover", right: null },
  ]);
});

test("on a phone, a book is one page at a time, each page's number under its side", () => {
  const views = singlePageViews(book(["a", "b", "c"]));
  assert.deepEqual(views.map(viewLabel), [
    "Front cover",
    "Page 1",
    "Page 2",
    "Page 3",
    "Back cover",
  ]);
  assert.deepEqual(viewSides(views[1]!), { left: null, right: "1" });
  assert.deepEqual(viewSides(views[2]!), { left: "2", right: null });
});

test("on a phone, the blank page before a spread is left out, and the pages keep their numbers", () => {
  const spread = [{ ...page("a"), linkNext: true }, page("b")];
  const views = singlePageViews(book(["a"], spread));
  assert.deepEqual(views.map(viewLabel), ["Front cover", "Page 2", "Page 3", "Back cover"]);
});
