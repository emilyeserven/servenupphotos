import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_APPEARANCE } from "#utils/appearance";
import { layoutOf, sketchName, withLayout, withSiteName } from "#utils/appearance-homepage";

test("a look with no homepage layout has the usual one", () => {
  const usual = { photoName: "bottom-left", align: "center", tiles: "under-title" };
  assert.deepEqual(layoutOf(DEFAULT_APPEARANCE), usual);
  assert.deepEqual(layoutOf({ ...DEFAULT_APPEARANCE, homepage: {} }), usual);
});

test("changing one part of the layout keeps the others", () => {
  const left = withLayout(DEFAULT_APPEARANCE, { align: "left" });
  const both = withLayout(left, { photoName: "off" });
  assert.deepEqual(both.homepage, { align: "left", photoName: "off" });
  assert.deepEqual(layoutOf(both), { photoName: "off", align: "left", tiles: "under-title" });
});

test("an emptied site name is left out, so the portfolio keeps its own", () => {
  const named = withSiteName(DEFAULT_APPEARANCE, "Atelier Nord");
  assert.equal(named.siteName, "Atelier Nord");
  assert.equal(sketchName(named), "Atelier Nord");
  assert.equal(withSiteName(named, "").siteName, undefined);
  assert.equal(sketchName(DEFAULT_APPEARANCE), "Your portfolio");
});
