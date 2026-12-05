import assert from "node:assert/strict";
import { test } from "node:test";
import type { MetaGroupFile } from "#queries/groups";
import { groupNames, sharedGroups } from "#utils/shared-groups";

const wide: MetaGroupFile = {
  id: "focal-length-wide-angle",
  name: "Wide angle",
  description: "",
  field: "focalLength",
  values: [],
  range: { min: 10, max: 24 },
};

test("a top-level group gets an empty parent for the Grid's filters", () => {
  assert.equal(sharedGroups([wide])[0]?.parent, "");
  assert.equal(sharedGroups([{ ...wide, parent: "lens" }])[0]?.parent, "lens");
});

test("each group's name is taken, with its field as the tag prompt names it", () => {
  assert.deepEqual(groupNames([wide]), [
    { name: "Wide angle", label: "focal length", reason: "a metadata group has that name" },
  ]);
});
