import assert from "node:assert/strict";
import { test } from "node:test";
import { usedPostDays } from "#utils/social-post-dates";
import type { PostedPhotoFile } from "#utils/social-post-days";

/** A photo file named name with this JSON. */
function file(name: string, data: Record<string, unknown>): PostedPhotoFile {
  return { path: `photos/${name}.json`, name, data, image: null, inFlight: false };
}

const files = [
  file("a", {
    id: 1,
    socialPosts: [{ platform: "instagram", date: "2026-12-07", status: "planned", url: "" }],
  }),
  file("b", { id: 2 }),
  file("c", { id: 3 }),
  file("d", {}),
];

test("names each day other photos post on, from their Social media posts", () => {
  assert.deepEqual([...usedPostDays(files, "instagram", "photos/b.json")], [["2026-12-07", ["a"]]]);
  assert.deepEqual([...usedPostDays(files, "instagram", "photos/a.json")], []);
  assert.deepEqual([...usedPostDays(files, "threads", "photos/b.json")], []);
});

test("adds the days a plugin plans for that platform, leaving out the photo itself", () => {
  const planned = {
    platform: "instagram",
    where: "the Instagram calendar",
    days: new Map([
      [1, "2026-12-07"],
      [2, "2026-12-08"],
      [3, "2026-12-09"],
    ]),
  };
  assert.deepEqual(
    [...usedPostDays(files, "instagram", "photos/c.json", [planned])],
    [
      ["2026-12-07", ["a"]],
      ["2026-12-08", ["b"]],
    ],
  );
  assert.deepEqual([...usedPostDays(files, "threads", "photos/c.json", [planned])], []);
});
