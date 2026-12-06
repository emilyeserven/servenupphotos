import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

/** The portfolio's index.html, to which the Analytics plugin adds Umami's script. */
const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

test("no element is named umami, which would stop Umami's tracker from setting up", () => {
  assert.doesNotMatch(indexHtml, /\b(id|name)="umami"/);
});
