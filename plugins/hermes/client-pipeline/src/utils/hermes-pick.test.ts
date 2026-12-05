import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_PICK, pickOf, shownProfile, withProfile } from "#utils/hermes-pick";

const opus = { profile: "", provider: "anthropic", model: "claude-opus-5-5" };

test("a pick saved before profiles is on the default profile", () => {
  assert.deepEqual(pickOf({ provider: "anthropic", model: "claude-opus-5-5" }), opus);
  assert.deepEqual(pickOf(undefined), DEFAULT_PICK);
});

test("another profile goes back to Hermes default's model", () => {
  assert.deepEqual(withProfile(opus, "photo-editor"), {
    profile: "photo-editor",
    provider: "",
    model: "",
  });
  assert.equal(withProfile(opus, ""), opus);
});

test("a profile no longer saved shows as the default one", () => {
  assert.equal(shownProfile(["photo-editor"], "photo-editor"), "photo-editor");
  assert.equal(shownProfile(["photo-editor"], "tagger"), "");
});
