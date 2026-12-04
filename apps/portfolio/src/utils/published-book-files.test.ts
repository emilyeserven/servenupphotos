import assert from "node:assert/strict";
import { test } from "node:test";
import { publishedBookFiles } from "@/utils/published-book-files";

const slot = (photo: string) => ({ photo, caption: null });

test("publishedBookFiles keeps the books shown on the portfolio, by name, with their photos", () => {
  const books = [
    { id: "draft", name: "Draft", pages: [{ slots: [slot("a.json")] }] },
    { id: "seoul", name: "Seoul", portfolio: true, pages: [] },
    {
      id: "korea",
      name: "Korea",
      portfolio: true,
      pages: [
        { slots: [slot("a.json"), slot("")] },
        { slots: [slot("a.json"), slot("gone.json")] },
      ],
    },
  ];
  const files = publishedBookFiles(books, (path) => (path === "gone.json" ? null : { file: path }));
  assert.deepEqual(
    files.map((f) => f.book.id),
    ["korea", "seoul"],
  );
  assert.deepEqual(files[0]?.photos, { "a.json": { file: "a.json" } });
  assert.deepEqual(
    publishedBookFiles(null, () => null),
    [],
  );
});
