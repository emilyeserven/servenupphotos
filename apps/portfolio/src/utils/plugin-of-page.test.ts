import assert from "node:assert/strict";
import { test } from "node:test";
import { pluginOfPage } from "#utils/plugin-of-page";

const CLAIMED = [["/albums/trips", "trips"]] as const;

test("a page under a path a plugin claims is that plugin's", () => {
  assert.equal(pluginOfPage("/albums/trips/japan-2026-09-22", [], CLAIMED), "trips");
  assert.equal(pluginOfPage("/albums/trips", [], CLAIMED), "trips");
});

test("a page that only starts like a claimed path isn't the plugin's", () => {
  assert.equal(pluginOfPage("/albums/tripsy", [], CLAIMED), undefined);
  assert.equal(pluginOfPage("/albums/japan", [], CLAIMED), undefined);
});

test("a page under a plugin's ID is that plugin's", () => {
  assert.equal(pluginOfPage("/bio", ["bio"], CLAIMED), "bio");
  assert.equal(pluginOfPage("/grid", ["bio"], CLAIMED), undefined);
});
