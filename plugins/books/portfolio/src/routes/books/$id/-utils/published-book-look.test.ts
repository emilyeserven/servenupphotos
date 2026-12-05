import assert from "node:assert/strict";
import { test } from "node:test";
import { publishedLook } from "#routes/books/$id/-utils/published-book-look";

/** A book on the portfolio with one page of two places, and the photo file the first one places. */
function file() {
  return {
    book: {
      id: "trip",
      name: "Trip",
      template: "",
      pages: [
        {
          id: "p1",
          layout: "pair-left",
          title: null,
          slots: [
            { photo: "photos/gate.json", caption: null },
            { photo: "photos/gone.json", caption: "Written by hand" },
          ],
        },
      ],
    },
    photos: { "photos/gate.json": { title: "The Gate", date: "2026-03-01" } },
  };
}

test("a place's caption is the Photo Book template filled in from its photo, or the one written by hand", () => {
  const look = publishedLook(file());
  const [first, second] = file().book.pages[0]!.slots;
  assert.equal(look.captionFor(first!).split("\n")[0], "The Gate");
  assert.equal(look.captionFor(second!), "Written by hand");
});

test("a place whose photo the portfolio doesn't have has no photo and an empty caption", () => {
  const look = publishedLook(file());
  assert.equal(look.photo("photos/gone.json"), undefined);
  assert.equal(look.captionFor({ photo: "photos/gone.json", caption: null }), "");
  assert.deepEqual(look.photo("photos/gate.json"), { title: "The Gate", date: "2026-03-01" });
});
