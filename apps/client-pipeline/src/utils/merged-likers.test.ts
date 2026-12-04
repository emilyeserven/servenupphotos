import assert from "node:assert/strict";
import { test } from "node:test";
import { likeCountOf, mergedLikers } from "#utils/merged-likers";

const jane = { id: "jane", name: "Jane" };
const sam = { id: "sam", name: "Sam" };

test("with no plugin keeping likes, nobody liked anything", () => {
  assert.equal(mergedLikers([]).size, 0);
});

test("one plugin's likers are given back as they are, so the Gallery's memos hold", () => {
  const map = new Map([[1, [jane]]]);
  assert.equal(mergedLikers([map]), map);
});

test("several plugins' likers are put together by photo", () => {
  const merged = mergedLikers([
    new Map([[1, [jane]]]),
    new Map([
      [1, [sam]],
      [2, [sam]],
    ]),
  ]);
  assert.deepEqual(merged.get(1), [jane, sam]);
  assert.deepEqual(merged.get(2), [sam]);
});

test("a photo's like count is how many people liked it, and 0 without a numeric ID", () => {
  const likers = new Map([[1, [jane, sam]]]);
  assert.equal(likeCountOf(1, likers), 2);
  assert.equal(likeCountOf(2, likers), 0);
  assert.equal(likeCountOf("1", likers), 0);
  assert.equal(likeCountOf(undefined, likers), 0);
});
