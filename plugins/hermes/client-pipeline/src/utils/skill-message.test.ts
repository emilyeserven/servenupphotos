import assert from "node:assert/strict";
import { test } from "node:test";
import { skillMessage } from "#utils/skill-message";

test("the message names the skill and carries the whole file", () => {
  const message = skillMessage("servenup-pipeline", "---\nname: servenup-pipeline\n---\n");
  assert.match(message, /called "servenup-pipeline"/);
  assert.ok(message.endsWith("---\nname: servenup-pipeline\n---\n"));
});
