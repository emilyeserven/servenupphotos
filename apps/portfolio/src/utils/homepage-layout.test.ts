import assert from "node:assert/strict";
import { test } from "node:test";
import { homepageLayout } from "#utils/homepage-layout";

test("with nothing picked, the homepage is centered with the tiles under the name", () => {
  const usual = { photoName: "bottom-left", align: "center", tiles: "under-title" };
  assert.deepEqual(homepageLayout(undefined), usual);
  assert.deepEqual(homepageLayout({}), usual);
});

test("a picked part changes only that part, and one left undefined keeps its usual place", () => {
  assert.deepEqual(homepageLayout({ align: "left", tiles: undefined, photoName: "off" }), {
    photoName: "off",
    align: "left",
    tiles: "under-title",
  });
});
