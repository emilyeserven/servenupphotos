import assert from "node:assert/strict";
import { test } from "node:test";
import analyticsPlugin, { SCRIPT_ID, UMAMI_TAG } from "#vite";
import { UMAMI_SCRIPT_ID } from "@servenup/portfolio/src/utils/page-views.ts";

test("Umami's script tag has the id page-views.ts listens on", () => {
  assert.equal(SCRIPT_ID, UMAMI_SCRIPT_ID);
  assert.equal(UMAMI_TAG.attrs?.id, UMAMI_SCRIPT_ID);
});

test("the tag isn't named umami, which would stop Umami's tracker from setting up", () => {
  assert.notEqual(UMAMI_TAG.attrs?.id, "umami");
  assert.notEqual(UMAMI_TAG.attrs?.name, "umami");
});

test("the plugin adds the tag to the head of index.html", () => {
  const transform = analyticsPlugin().transformIndexHtml as () => unknown;
  assert.deepEqual(transform(), [UMAMI_TAG]);
  assert.equal(UMAMI_TAG.injectTo, "head");
});
