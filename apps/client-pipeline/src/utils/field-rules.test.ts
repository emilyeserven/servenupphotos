import assert from "node:assert/strict";
import { test } from "node:test";
import { type FieldRules, NO_FIELD_RULES, overrideChanges } from "#utils/field-rules";

/** A rule naming the X-T5 in full. */
const rename: FieldRules = {
  rules: [(exif) => (exif.camera === "X-T5" ? { camera: "Fujifilm X-T5" } : {})],
  frozen: false,
};

test("a rule writes over the EXIF value and keeps it in exifOriginals", () => {
  assert.deepEqual(overrideChanges(rename, [], { camera: "X-T5", lens: "21.0 mm" }), {
    camera: "Fujifilm X-T5",
    exifOriginals: { camera: "X-T5" },
  });
});

test("a field no rule sets any more goes back to its EXIF value", () => {
  const photo = { camera: "Fuji X-T5", exifOriginals: { camera: "Canon EOS 80D" } };
  assert.deepEqual(overrideChanges(rename, [], photo), {
    camera: "Canon EOS 80D",
    exifOriginals: {},
  });
});

test("while no plugin gives rules, what earlier rules wrote stays", () => {
  const photo = { camera: "Fujifilm X-T5", exifOriginals: { camera: "X-T5" } };
  assert.deepEqual(overrideChanges(NO_FIELD_RULES, [], photo), {});
});

test("the custom lens is made over the rules", () => {
  const lens = {
    id: "ttartisan-50",
    name: "TTArtisan 50mm",
    description: "",
    focalLength: 50,
    aperture: null,
    manualAperture: false,
  };
  const photo = { camera: "X-T5", lens: null, focalLength: null, customLens: "ttartisan-50" };
  const changes = overrideChanges(rename, [lens], photo);
  assert.equal(changes.camera, "Fujifilm X-T5");
  assert.equal(changes.lens, "TTArtisan 50mm");
  assert.equal(changes.focalLength, 50);
});
