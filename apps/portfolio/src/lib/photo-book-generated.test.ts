import assert from "node:assert/strict";
import { test } from "node:test";
import type { PhotoBook } from "@portfolio/lib/photo-book";
import {
  addGeneratedPage,
  changeGenerated,
  generatedKind,
  isGeneratedPage,
  generatedTextSize,
  setGeneratedTitle,
} from "@portfolio/lib/photo-book-generated";

const book: PhotoBook = {
  id: "korea",
  name: "Korea",
  template: "",
  pages: [{ id: "page-1", layout: "full", title: null, slots: [{ photo: "", caption: null }] }],
};

test("a generated page is an other page added at the end of the book, named after its kind", () => {
  const added = addGeneratedPage(book, "places-index");
  const page = added.pages[1];
  assert.deepEqual(page, {
    id: "page-2",
    layout: "other",
    name: "Places Index",
    title: "Places",
    slots: [],
    generated: { kind: "places-index" },
  });
  assert.deepEqual(added.order, ["page-1", "page-2"]);
  assert.ok(page && isGeneratedPage(page));
  assert.ok(!isGeneratedPage(book.pages[0] as PhotoBook["pages"][number]));
  assert.equal(generatedKind("places-index").name, "Places Index");
});

test("a generated page's options are changed and tidied, its title set", () => {
  const added = addGeneratedPage(book, "places-index");
  const changed = changeGenerated(added, "page-2", (g) => ({
    ...g,
    columns: 5,
    pages: 40,
    textSize: 333,
    localized: true,
    hidden: ["city:Seoul"],
  }));
  // A page saved with `localized` is saved with `names` from then on.
  assert.deepEqual(changed.pages[1]?.generated, {
    kind: "places-index",
    columns: 3,
    pages: 20,
    textSize: 200,
    names: "localRomanized",
    hidden: ["city:Seoul"],
  });
  const back = changeGenerated(changed, "page-2", (g) => ({
    ...g,
    columns: 1,
    pages: 1,
    textSize: 100,
    names: undefined,
    hidden: [],
  }));
  assert.deepEqual(back.pages[1]?.generated, { kind: "places-index" });
  assert.equal(setGeneratedTitle(added, "page-2", "Where").pages[1]?.title, "Where");
  // Other pages don't change.
  assert.equal(changeGenerated(added, "page-1", (g) => g).pages[0], added.pages[0]);
});

test("a generated page's text size steps by 5, from 50 to 200", () => {
  assert.equal(generatedTextSize({}), 100);
  assert.equal(generatedTextSize({ textSize: 85 }), 85);
  assert.equal(generatedTextSize({ textSize: 87 }), 85);
  assert.equal(generatedTextSize({ textSize: 88 }), 90);
  assert.equal(generatedTextSize({ textSize: 10 }), 50);
  assert.equal(generatedTextSize({ textSize: 999 }), 200);
});
