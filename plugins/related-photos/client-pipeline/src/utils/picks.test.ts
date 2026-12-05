import assert from "node:assert/strict";
import { test } from "node:test";
import { foundIds, pickFields, picksChanged, savedPicks } from "#utils/picks";

test("savedPicks reads the picks in order, each with its note or none", () => {
  const file = { picked: [4, 3, "x"], notes: { "4": "Same canal at night", "3": 7 } };
  assert.deepEqual(savedPicks(file), [
    { id: 4, note: "Same canal at night" },
    { id: 3, note: "" },
  ]);
  assert.deepEqual(savedPicks(undefined), []);
});

test("foundIds reads the photos found, and none from a photo without a file", () => {
  assert.deepEqual(foundIds({ similar: [2, 3] }), [2, 3]);
  assert.deepEqual(foundIds(undefined), []);
});

test("pickFields keeps only the notes with text, trimmed", () => {
  assert.deepEqual(
    pickFields([
      { id: 4, note: "  Night " },
      { id: 3, note: " " },
    ]),
    { ids: [4, 3], notes: { "4": "Night" } },
  );
});

test("picksChanged notices a new order or note", () => {
  const saved = [
    { id: 1, note: "" },
    { id: 2, note: "a" },
  ];
  assert.equal(picksChanged(saved, [...saved]), false);
  assert.equal(picksChanged(saved, saved.toReversed()), true);
  assert.equal(picksChanged(saved, [saved[0], { id: 2, note: "b" }]), true);
});
