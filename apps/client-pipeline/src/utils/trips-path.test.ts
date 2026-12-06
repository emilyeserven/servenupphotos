import assert from "node:assert/strict";
import { test } from "node:test";
import { tripsPath } from "#utils/trips-path";

test("a Trip's old page opens its page under /trips/trip/", () => {
  assert.equal(tripsPath("trips/korea-2026-09-12"), "/trips/trip/korea-2026-09-12");
});

test("a day's old pages open at the same path under /trips/", () => {
  assert.equal(tripsPath("2026-09-22/route"), "/trips/2026-09-22/route");
  assert.equal(tripsPath("2026-09-22"), "/trips/2026-09-22");
});
