import assert from "node:assert/strict";
import { test } from "node:test";
import { albumFor } from "#utils/album-for";

test("a suggested name is an existing album by ID or name, or a new one", () => {
  const albums = [
    { id: "kyoto", name: "Kyoto" },
    { id: "jp", name: "Japan" },
  ];
  assert.deepEqual(albumFor("kyoto", albums), { id: "kyoto", existing: true });
  assert.deepEqual(albumFor("japan", albums), { id: "jp", existing: true });
  assert.deepEqual(albumFor("Nara Deer", albums), { id: "nara-deer", existing: false });
});
