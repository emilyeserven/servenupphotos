import type { SanitizedExif } from "#queries/exif";
import type { PhotoGroups } from "#queries/organize";
import type { PhotoData } from "#queries/photos";

/**
 * The body Save sends for a new photo: its places and its "no GPS on purpose" box, which the Photo
 * page keeps on the sanitized EXIF, go next to the albums and tags, and its custom lens in
 * `photoKeys`, where the backend takes them. The backend refuses a sanitized EXIF with fields it
 * doesn't know.
 */
export function photoData(
  name: string,
  file: string,
  sanitized: SanitizedExif,
  groups: PhotoGroups,
): PhotoData {
  const { places = [], noGps = false, customLens = null, ...exif } = sanitized;
  const photoKeys = customLens === null ? {} : { photoKeys: { customLens } };
  return { name, file, sanitized: exif, ...groups, places, noGps, ...photoKeys };
}
