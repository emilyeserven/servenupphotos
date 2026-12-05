import assert from "node:assert/strict";
import { test } from "node:test";
import { pluginTree, requiredOff } from "#utils/plugin-requires";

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
