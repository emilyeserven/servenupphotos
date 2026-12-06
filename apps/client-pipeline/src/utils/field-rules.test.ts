import assert from "node:assert/strict";
import { test } from "node:test";
import { type FieldRules, NO_FIELD_RULES, fieldRulesOf, overrideChanges } from "#utils/field-rules";

/** A rule naming the X-T5 in full. */
const rename: FieldRules = {
  rules: [(exif) => (exif.camera === "X-T5" ? { camera: "Fujifilm X-T5" } : {})],
  frozen: false,
};

test("a rule writes over the EXIF value and keeps it in exifOriginals", () => {
  assert.deepEqual(overrideChanges(rename, { camera: "X-T5", lens: "21.0 mm" }), {
    camera: "Fujifilm X-T5",
    exifOriginals: { camera: "X-T5" },
  });
});

test("a field no rule sets any more goes back to its EXIF value", () => {
  const photo = { camera: "Fuji X-T5", exifOriginals: { camera: "Canon EOS 80D" } };
  assert.deepEqual(overrideChanges(rename, photo), {
    camera: "Canon EOS 80D",
    exifOriginals: {},
  });
});

test("while no plugin gives rules, what earlier rules wrote stays", () => {
  const photo = { camera: "Fujifilm X-T5", exifOriginals: { camera: "X-T5" } };
  assert.deepEqual(overrideChanges(NO_FIELD_RULES, photo), {});
});

test("a later rule can go by the photo's own fields, and wins over an earlier one", () => {
  const byLens: FieldRules = {
    rules: [
      (exif) => (exif.lens === null ? { lens: "Unknown" } : {}),
      (_exif, photo) => (photo.customLens === "ttartisan-50" ? { lens: "TTArtisan 50mm" } : {}),
    ],
    frozen: false,
  };
  const photo = { camera: "X-T5", lens: null, customLens: "ttartisan-50" };
  assert.deepEqual(overrideChanges(byLens, photo), {
    lens: "TTArtisan 50mm",
    exifOriginals: { lens: null },
  });
});

test("the plugins' rules are put together, with a plugin's own rule as edited in place of its saved one", () => {
  const saved = () => ({ camera: "Saved" });
  const edited = () => ({ camera: "Edited" });
  const lens = () => ({ lens: "Lens" });
  const given = [
    { plugin: "camera-overrides", rule: saved },
    { plugin: "lenses", rule: lens },
    { plugin: "stats" },
  ];
  assert.deepEqual(fieldRulesOf(given, false), { rules: [saved, lens], frozen: false });
  assert.deepEqual(fieldRulesOf(given, true, { plugin: "camera-overrides", rule: edited }), {
    rules: [edited, lens],
    frozen: true,
  });
  assert.equal(fieldRulesOf([{ plugin: "stats" }], false), NO_FIELD_RULES);
});
