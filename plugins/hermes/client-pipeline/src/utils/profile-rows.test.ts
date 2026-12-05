import assert from "node:assert/strict";
import { test } from "node:test";
import { keyPlaceholder, profilesBody, rowsOf } from "#utils/profile-rows";

const stored = [{ name: "photo-editor", key: { set: true, last4: "5678" } }];

test("an untouched key is kept and a blank row is dropped", () => {
  const rows = [
    ...rowsOf(stored),
    { id: 1, name: " tagger ", key: "k" },
    { id: 2, name: "", key: "" },
  ];
  assert.deepEqual(profilesBody(rows), {
    profiles: [{ name: "photo-editor" }, { name: "tagger", key: "k" }],
  });
});

test("the key field says what's saved, or where the key is", () => {
  assert.equal(keyPlaceholder(rowsOf(stored)[0]!), "Saved (…5678)");
  assert.equal(
    keyPlaceholder({ id: 1, name: "tagger", key: "" }),
    "API_SERVER_KEY from ~/.hermes/profiles/tagger/.env",
  );
});
