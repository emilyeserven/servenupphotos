import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  type CompareGroupFile,
  WITHOUT_IMAGES,
  applyMarks,
  isGroupFile,
  marksFromGroups,
  newGroupId,
} from "#utils/group-files";

const lost = { reason: "Soft", winners: [1], date: "2026-12-05", images: "kept" as const };

const files: CompareGroupFile[] = [
  { id: "lanterns", name: "Lanterns", photos: [1, 2], winners: [1], unselected: [] },
  { id: "doors", name: "Doors", photos: [], winners: [], unselected: [{ id: 3, ...lost }] },
];

describe("marksFromGroups", () => {
  it("reads each photo's group, winner and Unselected mark", () => {
    const marks = marksFromGroups(files);
    assert.deepEqual(marks.get(1), { id: 1, group: "Lanterns", winner: true, unselected: null });
    assert.deepEqual(marks.get(2), { id: 2, group: "Lanterns", winner: false, unselected: null });
    assert.deepEqual(marks.get(3)?.unselected, { ...lost, group: "Doors" });
  });

  it("reads photos moved without their images as lost in no group", () => {
    const without = {
      ...WITHOUT_IMAGES,
      photos: [],
      winners: [],
      unselected: [{ id: 4, ...lost }],
    };
    assert.equal(marksFromGroups([without]).get(4)?.unselected?.group, "");
  });
});

describe("applyMarks", () => {
  it("moves a photo to a new group, making its file", () => {
    const change = applyMarks(files, [{ id: 2, group: "Boats", winner: false, unselected: null }]);
    assert.deepEqual(
      change.groups.map((group) => [group.id, group.photos]),
      [
        ["lanterns", [1]],
        ["boats", [2]],
      ],
    );
    assert.deepEqual(change.removed, []);
  });

  it("removes a group left with no photos, and leaves unchanged ones out", () => {
    const change = applyMarks(files, [{ id: 3, group: null, winner: false, unselected: null }]);
    assert.deepEqual(change, { groups: [], removed: ["doors"] });
  });

  it("moves the losers of a finished group to its unselected photos", () => {
    const change = applyMarks(files, [
      { id: 1, group: null, winner: false, unselected: null },
      { id: 2, group: null, winner: false, unselected: { ...lost, group: "Lanterns" } },
    ]);
    assert.deepEqual(change.groups, [
      {
        id: "lanterns",
        name: "Lanterns",
        photos: [],
        winners: [],
        unselected: [{ id: 2, ...lost }],
      },
    ]);
  });

  it("puts photos moved without their images in their own group file", () => {
    const change = applyMarks(
      [],
      [{ id: 5, group: null, winner: false, unselected: { ...lost, group: "" } }],
    );
    assert.equal(change.groups[0]?.id, WITHOUT_IMAGES.id);
  });
});

describe("newGroupId", () => {
  it("makes lowercase words joined by hyphens, numbered when taken", () => {
    assert.equal(newGroupId("Lantern Street", new Set(["lantern-street"])), "lantern-street-2");
    assert.equal(newGroupId("Boats @ Pier!", new Set()), "boats-pier");
    assert.equal(newGroupId("  ", new Set()), "group");
  });
});

describe("isGroupFile", () => {
  it("reads a file with an ID, a name and its three lists", () => {
    assert.equal(isGroupFile(files[0]), true);
    assert.equal(isGroupFile({ id: "x", name: "X", photos: [] }), false);
    assert.equal(isGroupFile(null), false);
  });
});
