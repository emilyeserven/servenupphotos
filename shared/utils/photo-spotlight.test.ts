import assert from "node:assert/strict";
import { test } from "node:test";
import { spotlightFields } from "#utils/photo-spotlight";

test("spotlightFields uses the middle for a photo without spotlight focus points", () => {
  const none = { spotlightFocus: null, spotlightPlacement: null, zoneFocus: {} };
  assert.deepEqual(spotlightFields(null), none);
  assert.deepEqual(spotlightFields(undefined), none);
  assert.deepEqual(spotlightFields({}), none);
});

test("spotlightFields reads the single focus point and each zone's own", () => {
  const focus = { x: 30, y: 70 };
  const got = spotlightFields({
    focus,
    placement: null,
    zones: { homepage: { focus: { x: 52, y: 78 } }, "grid-header": { placement: focus } },
  });
  assert.deepEqual(got, {
    spotlightFocus: focus,
    spotlightPlacement: null,
    zoneFocus: {
      homepage: { focus: { x: 52, y: 78 }, placement: null },
      "grid-header": { focus: null, placement: focus },
    },
  });
});
