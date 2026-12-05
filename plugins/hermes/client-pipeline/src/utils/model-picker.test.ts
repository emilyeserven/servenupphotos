import assert from "node:assert/strict";
import { test } from "node:test";
import { HERMES_DEFAULT } from "#utils/model-choice";
import { defaultLabel, pickerView, shownValue } from "#utils/model-picker";

const sonnet = { provider: "anthropic", model: "claude-sonnet-5-5" };

test("the default option names Hermes's default model once it's known", () => {
  assert.equal(defaultLabel(true, undefined), "Reading Hermes's models…");
  assert.equal(defaultLabel(false, sonnet), "Hermes default (claude-sonnet-5-5)");
  assert.equal(defaultLabel(false, HERMES_DEFAULT), "Hermes default");
});

test("a pick Hermes no longer lists shows as the default", () => {
  assert.equal(shownValue([sonnet], sonnet), "anthropic\nclaude-sonnet-5-5");
  assert.equal(shownValue([], sonnet), "");
});

test("the picker reads an empty list until Hermes answers, and says why it failed", () => {
  const failed = pickerView({ error: new Error("Couldn't reach Hermes"), isPending: false });
  assert.deepEqual(failed, { list: [], label: "Hermes default", problem: "Couldn't reach Hermes" });
  const loaded = pickerView({
    data: { models: [sonnet], default: sonnet },
    error: null,
    isPending: false,
  });
  assert.equal(loaded.list.length, 1);
  assert.equal(loaded.label, "Hermes default (claude-sonnet-5-5)");
});
