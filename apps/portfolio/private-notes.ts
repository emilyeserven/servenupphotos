import type { Plugin } from "vite";

/** The combined photo lists the portfolio imports: ALLPHOTOS.json and ALLPHOTOS.local.json. */
const ALL_PHOTOS = /[/\\]ALLPHOTOS(\.local)?\.json$/;

/**
 * The photo fields only the pipeline uses, which the pipeline writes: the photographer-only notes,
 * the edits made to each original's EXIF in R2, and an unedited original saved in the photo's own
 * file before the Raw vs Edited plugin kept them in files of its own, whose JPEG's address must
 * never reach the site (plugins/raw-vs-edited/docs/README.md).
 */
const PRIVATE_KEYS = ["notes", "r2ExifEdits", "original"];

/** A photo with its pipeline-only fields taken off. */
export function withoutPrivate(photo: object): object {
  return Object.fromEntries(Object.entries(photo).filter(([key]) => !PRIVATE_KEYS.includes(key)));
}

/** The JSON of photos, a combined photo list, with each photo's pipeline-only fields taken off. */
function withoutPrivateFields(json: string): string {
  const photos: unknown = JSON.parse(json);
  if (!Array.isArray(photos)) return json;
  return JSON.stringify(
    photos.map((photo: unknown) =>
      photo && typeof photo === "object" ? withoutPrivate(photo) : photo,
    ),
  );
}

/**
 * Takes the photographer-only notes, the EXIF edit notes and any leftover unedited original off
 * every photo in the combined photo lists as they're imported, before Vite turns them into a
 * module, so they never reach the portfolio's build or its dev server's pages. See
 * docs/photo-notes.md and docs/r2-exif.md.
 */
export function privatePhotoNotes(): Plugin {
  return {
    name: "private-photo-notes",
    enforce: "pre",
    transform(code, id) {
      if (!ALL_PHOTOS.test(id.split("?")[0] ?? id)) return null;
      return { code: withoutPrivateFields(code), map: null };
    },
  };
}
