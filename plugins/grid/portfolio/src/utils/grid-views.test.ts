import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type GridViewMode,
  gridViewFor,
  gridViewsOn,
  type SomeViews,
  switchedOnViews,
} from "#utils/grid-views";
import type { ViewChoice } from "@servenup/portfolio/src/components/view-switcher";

const Icon = (() => null) as unknown as ViewChoice<GridViewMode>["Icon"];
const view = (mode: GridViewMode): ViewChoice<GridViewMode> => ({
  mode,
  label: mode,
  title: "",
  Icon,
});
const ALL: SomeViews<GridViewMode> = [view("square"), view("natural"), view("table")];
const NO_SQUARE: SomeViews<GridViewMode> = [view("natural"), view("table")];

/** The modes of a list of views. */
const modes = (views: ViewChoice<GridViewMode>[]) => views.map((v) => v.mode);

test("leaves out the views switched off, keeping the others' order", () => {
  assert.deepEqual(modes(switchedOnViews(ALL, { square: false, natural: true, table: true })), [
    "natural",
    "table",
  ]);
});

test("keeps Square when every view is switched off", () => {
  assert.deepEqual(modes(switchedOnViews(ALL, { square: false, natural: false, table: false })), [
    "square",
  ]);
});

test("shows the view the URL asks for while it's on", () => {
  assert.equal(gridViewFor(ALL, "table"), "table");
});

test("shows the first view when the URL names none", () => {
  assert.equal(gridViewFor(NO_SQUARE, undefined), "natural");
});

test("shows the first view when the URL's view is switched off", () => {
  assert.equal(gridViewFor(NO_SQUARE, "square"), "natural");
});

test("counts a view with no switch saved as on", () => {
  assert.deepEqual(gridViewsOn([{ id: "natural", enabled: false }]), {
    square: true,
    natural: false,
    table: true,
  });
});
