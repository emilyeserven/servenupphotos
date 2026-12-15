import assert from "node:assert/strict";
import { test } from "node:test";
import type { NavPage } from "#components/sidebar/nav-groups";
import { llmPluginNote, navPageShown, withoutLlm } from "#utils/llm";

const icon = (() => null) as unknown as NavPage["icon"];
const tags: NavPage = {
  title: "Tags",
  url: "/tags" as NavPage["url"],
  icon,
  children: [
    { title: "Small Tags", url: "/tags/small-tags" as NavPage["url"], icon },
    {
      title: "Bulk tagging",
      url: "/tags/tools/$section" as NavPage["url"],
      icon,
      heading: "Tools",
      llm: true,
    },
    { title: "Tag names", url: "/tags/tools/$section" as NavPage["url"], icon },
  ],
};

test("keeps every page while the LLM features are on", () => {
  assert.equal(navPageShown(tags, true), tags);
  assert.equal(navPageShown({ ...tags, llm: true }, true)?.title, "Tags");
});

test("hides an LLM page, and the LLM pages of a submenu, while they're off", () => {
  assert.equal(navPageShown({ ...tags, llm: true }, false), null);
  const shown = navPageShown(tags, false);
  assert.deepEqual(
    shown?.children?.map((p) => [p.title, p.heading]),
    [
      ["Small Tags", undefined],
      ["Tag names", "Tools"],
    ],
  );
});

test("drops a submenu left with no pages", () => {
  const albums: NavPage = { ...tags, children: [{ ...tags.children![1]!, heading: undefined }] };
  assert.equal(navPageShown(albums, false)?.children, undefined);
});

test("leaves out the list's LLM items only while they're off", () => {
  const items = [{ slug: "a" }, { slug: "b", llm: true }];
  assert.deepEqual(withoutLlm(items, true), items);
  assert.deepEqual(withoutLlm(items, false), [{ slug: "a" }]);
});

test("notes on a tile whether its plugin needs the LLM features", () => {
  assert.equal(llmPluginNote(undefined, true, false), undefined);
  assert.deepEqual(llmPluginNote(true, true, false)?.warning, true);
  assert.deepEqual(llmPluginNote(true, false, false)?.warning, false);
  assert.deepEqual(llmPluginNote(true, true, true)?.warning, false);
});
