import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  STYLE_ID,
  appearanceTags,
  portfolioAppearance,
  readAppearance,
  withSiteTitle,
} from "#appearance";

/** A repository folder with these files, by their path from its root. */
function repo(files: Record<string, unknown>): string {
  const root = mkdtempSync(path.join(tmpdir(), "appearance-"));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), JSON.stringify(content));
  }
  return root;
}

const DATA = "apps/portfolio/src/data/appearance";
const paper = {
  id: "site",
  font: "serif",
  radius: "small",
  light: { background: "#f6f1e7", text: "#2b2620", accent: "#8a4b2a" },
  dark: { background: "#1c1a17", text: "#ede6d8", accent: "#d9a066" },
};

const PAGE = "<head><title>Serven Up Photos</title></head>";

test("a picked site name becomes the page's title, with its HTML characters escaped", () => {
  const named = repo({ [`${DATA}/APPEARANCE.json`]: [{ ...paper, siteName: " Tom & <Jerry> " }] });
  assert.equal(withSiteTitle(PAGE, named), "<head><title>Tom &amp; &lt;Jerry&gt;</title></head>");
  assert.equal(withSiteTitle(PAGE, repo({ [`${DATA}/APPEARANCE.json`]: [paper] })), PAGE);
  assert.equal(withSiteTitle(PAGE, repo({})), PAGE);
});

test("with no look saved, nothing is added to the page", () => {
  const root = repo({});
  assert.equal(readAppearance(root), null);
  assert.deepEqual(appearanceTags(root), []);
});

test("the committed look becomes one style tag in the head", () => {
  const root = repo({ [`${DATA}/APPEARANCE.json`]: [paper] });
  const transform = portfolioAppearance(root).transformIndexHtml as (html: string) => unknown;
  const [tag, ...rest] = appearanceTags(root);
  assert.deepEqual(transform(PAGE), { html: PAGE, tags: [tag] });
  assert.equal(rest.length, 0);
  assert.equal(tag.tag, "style");
  assert.equal(tag.attrs?.id, STYLE_ID);
  assert.equal(tag.injectTo, "head");
  assert.match(String(tag.children), /--background:#f6f1e7/);
});

test("a look's Google Fonts are loaded by links ahead of its style", () => {
  const look = { ...paper, googleFonts: { body: "Playfair Display", heading: "Lobster" } };
  const tags = appearanceTags(repo({ [`${DATA}/APPEARANCE.json`]: [look] }));
  assert.deepEqual(
    tags.map((tag) => tag.attrs?.rel ?? tag.tag),
    ["preconnect", "preconnect", "stylesheet", "style"],
  );
  assert.equal(
    tags[2]?.attrs?.href,
    "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Lobster:wght@400;500;600;700&display=swap",
  );
  assert.match(String(tags[3]?.children), /--font-headings:"Lobster", "Playfair Display",/);
});

test("the local copy wins over the committed look", () => {
  const root = repo({
    [`${DATA}/APPEARANCE.json`]: [paper],
    [`${DATA}/APPEARANCE.local.json`]: [{ ...paper, radius: "large" }],
  });
  assert.equal(readAppearance(root)?.radius, "large");
});

test("a look the portfolio can't draw is left out, so nothing unchecked reaches the page", () => {
  const bad = { ...paper, light: { ...paper.light, text: "red;}</style><script>" } };
  assert.deepEqual(appearanceTags(repo({ [`${DATA}/APPEARANCE.json`]: [bad] })), []);
  assert.deepEqual(appearanceTags(repo({ [`${DATA}/APPEARANCE.json`]: "not a list" })), []);
});
