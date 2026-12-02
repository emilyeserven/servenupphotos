import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { UMAMI_SCRIPT_ID } from "@portfolio/lib/page-views";

/** The portfolio's index.html, which loads Umami's script. */
const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

test("Umami's script tag has the id page-views.ts listens on", () => {
  assert.match(indexHtml, new RegExp(`<script\\s+id="${UMAMI_SCRIPT_ID}"`));
});

test("no element is named umami, which would stop Umami's tracker from setting up", () => {
  assert.doesNotMatch(indexHtml, /\b(id|name)="umami"/);
});
