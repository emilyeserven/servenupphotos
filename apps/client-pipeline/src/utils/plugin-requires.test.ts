import assert from "node:assert/strict";
import { test } from "node:test";
import { pluginGroups, pluginTree, requiredOff, requiresNotes } from "#utils/plugin-requires";

const plugins = [
  { id: "instagram", name: "Instagram", switchedOn: false },
  { id: "bio", name: "Bio", switchedOn: true },
];

test("names each required plugin whose switch is off", () => {
  assert.deepEqual(requiredOff(plugins, { requires: ["instagram", "bio"] }), ["Instagram"]);
  assert.deepEqual(requiredOff(plugins, { requires: ["bio"] }), []);
  assert.deepEqual(requiredOff(plugins, { requires: [] }), []);
});

test("names a required plugin the backend doesn't have by its ID", () => {
  assert.deepEqual(requiredOff(plugins, { requires: ["printing"] }), ["printing"]);
});

/** A plugin with this ID that requires these, for pluginTree. */
function plugin(id: string, requires: string[] = []) {
  return { id, requires };
}

/** The tree as text: each ID with its children in brackets. */
function shape(nodes: ReturnType<typeof pluginTree>): string {
  return nodes
    .map((n) => (n.children.length ? `${n.plugin.id}[${shape(n.children)}]` : n.plugin.id))
    .join(" ");
}

test("nests each plugin under the first plugin it requires, keeping the order", () => {
  const plugins = [
    plugin("bio"),
    plugin("instagram"),
    plugin("post-to-instagram", ["instagram"]),
    plugin("reels", ["post-to-instagram", "bio"]),
    plugin("stats"),
  ];
  assert.equal(shape(pluginTree(plugins)), "bio instagram[post-to-instagram[reels]] stats");
});

test("lists at the top a plugin whose required plugin is missing, and a loop of requires", () => {
  const plugins = [plugin("a", ["printing"]), plugin("b", ["c"]), plugin("c", ["b"])];
  assert.equal(shape(pluginTree(plugins)), "a b[c]");
});

const ig = { id: "instagram", name: "Instagram", switchedOn: false, requires: [] };
const post = {
  id: "post",
  name: "Post Directly to Instagram",
  switchedOn: true,
  requires: ["instagram"],
};
const reels = { id: "reels", name: "Reels", switchedOn: false, requires: ["instagram", "bio"] };
const instagram = [ig, post, reels];

test("says which plugins a plugin needs, and which turn off with it", () => {
  assert.deepEqual(requiresNotes(instagram, ig, false), {
    warning: undefined,
    notes: ["Turning it off also turns off Post Directly to Instagram and Reels"],
  });
  assert.deepEqual(requiresNotes(instagram, reels, false), {
    warning: undefined,
    notes: ["Needs Instagram and bio"],
  });
  assert.deepEqual(requiresNotes(instagram, { id: "bio", requires: [] }, true), {
    warning: undefined,
    notes: ["Turning it off also turns off Reels"],
  });
});

test("warns instead while a plugin is on and one it needs is off", () => {
  assert.deepEqual(requiresNotes(instagram, post, true), {
    warning: "Stays off until Instagram is turned on, since it needs it.",
    notes: [],
  });
  assert.deepEqual(
    requiresNotes(instagram, reels, true).warning,
    "Stays off until Instagram and bio is turned on, since it needs them.",
  );
});

test("groups each plugin others need with them, and lists the rest alone", () => {
  const plugins = [
    plugin("instagram"),
    plugin("bio"),
    plugin("post-to-instagram", ["instagram"]),
    plugin("reels", ["post-to-instagram"]),
    plugin("stats"),
  ];
  const { alone, groups } = pluginGroups(pluginTree(plugins));
  assert.deepEqual(
    alone.map((p) => p.id),
    ["bio", "stats"],
  );
  assert.deepEqual(
    groups.map((g) => g.map((p) => p.id)),
    [["instagram", "post-to-instagram", "reels"]],
  );
});
