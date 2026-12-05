import assert from "node:assert/strict";
import { test } from "node:test";
import type { InstagramPhotoFile } from "#queries/instagram";
import {
  type CalendarPhoto,
  dayFiles,
  daysById,
  filesById,
  unsavedDays,
  withDays,
} from "#utils/instagram-files";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";

/** A photo file at photos/name.json with this ID, or none. */
function photo(name: string, id?: number): SocialPhoto {
  return { path: `photos/${name}.json`, data: id === undefined ? {} : { id } } as SocialPhoto;
}

/** A photo's Instagram file on day. */
function entry(id: number, day: string | null): InstagramPhotoFile {
  return { id, day, gridAnchor: false, gridGroupName: null };
}

const committed = filesById([entry(1, "2026-12-07"), entry(2, null)]);

test("gives each photo its committed day", () => {
  const days = withDays([photo("a", 1), photo("b", 2), photo("c", 3), photo("d")], committed);
  assert.deepEqual(
    days.map((p) => p.day),
    ["2026-12-07", null, null, null],
  );
});

test("lists only photos that have a day, by ID", () => {
  assert.deepEqual([...daysById([entry(1, "2026-12-07"), entry(2, null)])], [[1, "2026-12-07"]]);
});

test("marks a day unsaved when the files now differ from the committed day", () => {
  const photos: CalendarPhoto[] = withDays(
    [photo("a", 1), photo("b", 2), photo("c", 3)],
    committed,
  );
  const current = filesById([entry(1, "2026-12-08"), entry(2, null)]);
  assert.deepEqual(unsavedDays(photos, current), { "photos/a.json": "2026-12-08" });
  assert.deepEqual(unsavedDays(photos, committed), {});
});

test("saves a file for each moved photo, keeping its other fields", () => {
  const current = filesById([{ ...entry(1, "2026-12-07"), gridAnchor: true }]);
  const photos = [photo("a", 1), photo("b", 2), photo("c")];
  const next = {
    "photos/a.json": null,
    "photos/b.json": "2026-12-09",
    "photos/c.json": "2026-12-10",
  };
  assert.deepEqual(dayFiles(photos, next, current), [
    { id: 1, day: null, gridAnchor: true, gridGroupName: null },
    { id: 2, day: "2026-12-09", gridAnchor: false, gridGroupName: null },
  ]);
  assert.deepEqual(dayFiles(photos, { "photos/a.json": "2026-12-07" }, current), []);
});
