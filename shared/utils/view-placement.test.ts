import assert from "node:assert/strict";
import { test } from "node:test";
import { placeViews } from "#utils/view-placement";

const views = [
  { to: "/albums" },
  { to: "/grid", main: true, order: 40 },
  { to: "/map", main: true, order: 10 },
  { to: "/tags" },
];
const pages = (list: { to: string }[]) => list.map((view) => view.to);

test("with nothing picked, each plugin's main views come first by their order", () => {
  const { main, minor } = placeViews(views, undefined);
  assert.deepEqual(pages(main), ["/map", "/grid"]);
  assert.deepEqual(pages(minor), ["/albums", "/tags"]);
});

test("picked pages are the main views, in the order picked, and the rest are lesser", () => {
  const { main, minor } = placeViews(views, ["/tags", "/map"]);
  assert.deepEqual(pages(main), ["/tags", "/map"]);
  assert.deepEqual(pages(minor), ["/albums", "/grid"]);
});

test("a picked page with no view is skipped, and one picked twice shows once", () => {
  const { main, minor } = placeViews(views, ["/gone", "/grid", "/grid"]);
  assert.deepEqual(pages(main), ["/grid", "/grid"].slice(0, 1));
  assert.deepEqual(pages(minor), ["/albums", "/map", "/tags"]);
});

test("picking none leaves every view a lesser one", () => {
  const { main, minor } = placeViews(views, []);
  assert.deepEqual(main, []);
  assert.equal(minor.length, 4);
});
