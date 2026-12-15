import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { SITE_VIEWS, makeMain, makeSecondary, moveMain, viewsOf } from "#utils/site-views";

const plugins = path.resolve(import.meta.dirname, "../../../..");

/** Every .ts file of a plugin's portfolio part, joined, or "" when it has none. */
function portfolioSource(plugin: string): string {
  const src = path.join(plugins, plugin, "portfolio/src");
  if (!existsSync(src)) return "";
  return readdirSync(src, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .map((file) => readFileSync(path.join(src, file), "utf8"))
    .join("\n");
}

test("every plugin that lists a view in the site menu is in SITE_VIEWS", () => {
  const listed = SITE_VIEWS.map((view) => view.plugin);
  for (const plugin of readdirSync(plugins)) {
    const index = path.join(plugins, plugin, "portfolio/src/index.ts");
    if (!existsSync(index) || !/\bviews:/.test(readFileSync(index, "utf8"))) continue;
    assert.ok(listed.includes(plugin), `${plugin} lists a view that SITE_VIEWS leaves out`);
  }
});

test("each view in SITE_VIEWS has its plugin's page, name and place", () => {
  for (const view of SITE_VIEWS) {
    const source = portfolioSource(view.plugin);
    // A plugin whose folder was deleted leaves its line behind, which nothing shows.
    if (!source) continue;
    assert.ok(source.includes(`to: "${view.to}"`), `${view.plugin}'s page isn't ${view.to}`);
    assert.ok(source.includes(`label: "${view.label}"`), `${view.plugin} isn't "${view.label}"`);
    assert.equal(/\bmain: true/.test(source), view.main === true, `${view.plugin}'s main`);
    const order = /\border: (\d+),/.exec(source)?.[1];
    assert.equal(view.main ? Number(order) : undefined, view.order, `${view.plugin}'s order`);
  }
});

const views = viewsOf(["albums", "grid", "maps", "tags", "timeline"]);

test("only switched-on plugins' views are offered", () => {
  assert.deepEqual(
    views.map((view) => view.to),
    ["/albums", "/grid", "/map", "/tags", "/timeline"],
  );
});

test("the first change starts from the main features the plugins chose", () => {
  assert.deepEqual(makeMain(views, undefined, "/albums"), [
    "/map",
    "/timeline",
    "/grid",
    "/albums",
  ]);
  assert.deepEqual(makeSecondary(views, undefined, "/timeline"), ["/map", "/grid"]);
  assert.deepEqual(moveMain(views, undefined, "/grid", -1), ["/map", "/grid", "/timeline"]);
});

test("a saved list is changed as it is, and a page made main twice is there once", () => {
  assert.deepEqual(makeMain(views, ["/tags", "/map"], "/tags"), ["/map", "/tags"]);
  assert.deepEqual(makeSecondary(views, ["/tags"], "/tags"), []);
});

test("moving swaps with the nearest shown feature and stops at the ends", () => {
  // /color's plugin is off, so it has no view here and keeps its place in the list.
  const picked = ["/map", "/color", "/grid"];
  assert.deepEqual(moveMain(views, picked, "/grid", -1), ["/grid", "/color", "/map"]);
  assert.deepEqual(moveMain(views, picked, "/map", -1), picked);
  assert.deepEqual(moveMain(views, picked, "/grid", 1), picked);
  assert.deepEqual(moveMain(views, picked, "/color", 1), picked);
});
