import assert from "node:assert/strict";
import { test } from "node:test";
import { cameraOverridesRule, subjectRows } from "#utils/overrides";
import type { ExifValues } from "@servenup/client-pipeline/src/utils/field-rules";

/** A photo's EXIF values with these fields, the rest null. */
function exif(fields: Partial<ExifValues>): ExifValues {
  return { camera: null, lens: null, ...fields } as ExifValues;
}

/** Combined data whose head has these camera and lens overrides. */
function data(cameras: unknown[], lenses: unknown[]) {
  const file = (entries: unknown[]) => ({ data: entries });
  return { head: { cameras: file(cameras), lensoverrides: file(lenses) } } as never;
}

test("the lens's rules come first, so the camera's win", () => {
  const rule = cameraOverridesRule(
    data(
      [
        {
          id: "x-t5",
          camera: "X-T5",
          rules: [{ when: { field: "lens", value: "XF23mmF1.4 R" }, set: { aperture: 1.4 } }],
        },
      ],
      [
        {
          id: "xf23",
          lens: "XF23mmF1.4 R",
          rules: [{ when: null, set: { lens: "Fujinon XF 23mm F1.4 R", aperture: 2 } }],
        },
      ],
    ),
  );
  assert.deepEqual(rule(exif({ camera: "X-T5", lens: "XF23mmF1.4 R" })), {
    lens: "Fujinon XF 23mm F1.4 R",
    aperture: 1.4,
  });
  assert.deepEqual(rule(exif({ camera: "X-E4", lens: "XF35mmF1.4 R" })), {});
});

test("subjectRows lists each EXIF camera once, with its override", () => {
  const override = { camera: "X-T5" };
  const rows = subjectRows(
    [{ camera: "X-T5" }, { camera: "X-T5" }, { camera: "Canon EOS 80D" }],
    "camera",
    [override],
    (o) => o.camera,
  );
  assert.deepEqual(rows, [
    { name: "Canon EOS 80D", photos: 1, override: undefined },
    { name: "X-T5", photos: 2, override },
  ]);
});
