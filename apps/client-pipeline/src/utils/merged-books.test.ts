import assert from "node:assert/strict";
import { test } from "node:test";
import { mergedBooks } from "#utils/merged-books";

const korea = { id: "korea", name: "Korea" };
const japan = { id: "japan", name: "Japan" };

test("with no plugin keeping photo books, no photo is in one", () => {
  assert.equal(mergedBooks([]).size, 0);
});

test("one plugin's books are given back as they are, so the Gallery's memos hold", () => {
  const map = new Map([["a.json", [korea]]]);
  assert.equal(mergedBooks([map]), map);
});

test("several plugins' books are put together by photo file", () => {
  const merged = mergedBooks([
    new Map([["a.json", [korea]]]),
    new Map([
      ["a.json", [japan]],
      ["b.json", [japan]],
    ]),
  ]);
  assert.deepEqual(merged.get("a.json"), [korea, japan]);
  assert.deepEqual(merged.get("b.json"), [japan]);
});
