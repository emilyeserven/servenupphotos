import assert from "node:assert/strict";
import { test } from "node:test";
import { membersByPhoto, withGroupMembers } from "#utils/group-members";

test("membersByPhoto lists each photo's groups in the groups' order", () => {
  const members = membersByPhoto([
    { id: "street", photos: [3, 1] },
    { id: "night" },
    { id: "architecture", photos: [1] },
  ]);
  assert.deepEqual(members.get(1), ["street", "architecture"]);
  assert.deepEqual(members.get(3), ["street"]);
  assert.equal(members.get(2), undefined);
});

test("membersByPhoto lists a group once when its file repeats a photo", () => {
  assert.deepEqual(membersByPhoto([{ id: "street", photos: [1, 1] }]).get(1), ["street"]);
});

test("withGroupMembers gives each photo its groups under the key, empty for none", () => {
  const entries = withGroupMembers(
    [{ id: 1 }, { id: 2 }],
    [{ id: "street", photos: [1] }],
    "genres",
  );
  assert.deepEqual(entries, [
    { id: 1, genres: ["street"] },
    { id: 2, genres: [] },
  ]);
});
