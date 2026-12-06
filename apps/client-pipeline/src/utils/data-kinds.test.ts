import assert from "node:assert/strict";
import { test } from "node:test";
import { kindInFolder } from "#utils/data-kinds";

test("a kind kept in a folder of another name is found by its folder", () => {
  assert.equal(kindInFolder("trips"), "timeline");
  assert.equal(kindInFolder("trips-lines"), "triplines");
  assert.equal(kindInFolder("gear-photos"), "gearphotos");
});

test("a kind kept in the folder of its own name is found by it", () => {
  assert.equal(kindInFolder("albums"), "albums");
});

test("a folder with no kind finds none", () => {
  assert.equal(kindInFolder("timeline"), undefined);
});
