import assert from "node:assert/strict";
import { test } from "node:test";
import { booksByPath } from "#utils/books-by-file";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";

const book = (id: string, photos: string[]): PhotoBook =>
  ({
    id,
    name: id.toUpperCase(),
    template: "",
    pages: [
      {
        id: "p1",
        layout: "full",
        title: null,
        slots: photos.map((photo) => ({ photo, caption: null })),
      },
    ],
  }) as PhotoBook;

test("each photo file lists the books it's placed in", () => {
  const byPath = booksByPath([book("korea", ["a.json", "b.json"]), book("japan", ["a.json"])]);
  assert.deepEqual(byPath.get("a.json"), [
    { id: "korea", name: "KOREA" },
    { id: "japan", name: "JAPAN" },
  ]);
  assert.deepEqual(byPath.get("b.json"), [{ id: "korea", name: "KOREA" }]);
  assert.equal(byPath.get("c.json"), undefined);
});
