import assert from "node:assert/strict";
import { test } from "node:test";
import { lensFields, ruleOf } from "#utils/lens-rule";

const manual = {
  id: "ttartisan-50",
  name: "TTArtisan 50mm",
  description: "",
  focalLength: 50,
  aperture: null,
  manualAperture: true,
};
const helios = {
  ...manual,
  id: "helios",
  name: "Helios 44-2",
  focalLength: null,
  aperture: 2,
  manualAperture: false,
};

test("a lens writes its name, focal length and aperture", () => {
  assert.deepEqual(lensFields(manual), {
    lens: "TTArtisan 50mm",
    focalLength: 50,
    aperture: null,
    manualAperture: true,
  });
  assert.deepEqual(lensFields(helios), { lens: "Helios 44-2", aperture: 2, manualAperture: false });
});

test("the rule goes by the photo's customLens", () => {
  const rule = ruleOf([manual, helios]);
  const exif = { camera: "X-T5" } as Parameters<typeof rule>[0];
  assert.equal(rule(exif, { customLens: "helios" }).lens, "Helios 44-2");
  assert.deepEqual(rule(exif, { customLens: "removed" }), {});
  assert.deepEqual(rule(exif, { customLens: null }), {});
});
