import assert from "node:assert/strict";
import { test } from "node:test";
import { requiredOff } from "#utils/plugin-requires";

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
