import assert from "node:assert/strict";
import { test } from "node:test";
import { withHashtags } from "@/utils/instagram-planned";

test("hashtags the caption doesn't have go on the end", () => {
  assert.equal(withHashtags("Late light. #nyc", ["NYC", "street"]), "Late light. #nyc\n\n#street");
  assert.equal(withHashtags("Late light.", []), "Late light.");
});
