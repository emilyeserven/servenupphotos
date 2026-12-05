import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HERMES_DEFAULT,
  answeredByAnother,
  byProvider,
  choiceFromValue,
  choiceValue,
  hasChoice,
} from "#utils/model-choice";

const sonnet = { provider: "anthropic", model: "claude-sonnet-5-5", providerName: "Anthropic" };
const opus = { provider: "anthropic", model: "claude-opus-5-5", providerName: "Anthropic" };
const local = { provider: "ollama", model: "llama", providerName: "Ollama" };

test("a choice survives the picker's value", () => {
  assert.deepEqual(choiceFromValue(choiceValue(sonnet)), {
    provider: "anthropic",
    model: "claude-sonnet-5-5",
  });
  assert.equal(choiceValue(HERMES_DEFAULT), "");
  assert.deepEqual(choiceFromValue(""), HERMES_DEFAULT);
});

test("a model Hermes no longer lists isn't kept", () => {
  assert.equal(hasChoice([sonnet], sonnet), true);
  assert.equal(hasChoice([sonnet], opus), false);
});

test("models are grouped by provider in the list's order", () => {
  const groups = byProvider([sonnet, local, opus]);
  assert.deepEqual(
    groups.map((g) => [g.name, g.models.map((m) => m.model)]),
    [
      ["Anthropic", ["claude-sonnet-5-5", "claude-opus-5-5"]],
      ["Ollama", ["llama"]],
    ],
  );
});

test("another model answering is noticed only when one was picked", () => {
  assert.equal(answeredByAnother(sonnet, opus), true);
  assert.equal(answeredByAnother(sonnet, sonnet), false);
  assert.equal(answeredByAnother(HERMES_DEFAULT, opus), false);
});
