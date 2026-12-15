import type { CombinedData, CombinedFile, CombinedFiles } from "#queries/photos";
import { type ListingGroup, withGroupMembers } from "@servenup/shared/utils/group-members";
import { type PhotoKeyEntry, withPhotoKey } from "@servenup/shared/utils/photo-keys";

/**
 * The kinds whose files list their photos, rather than each photo file listing them: a photo's
 * albums, tags and genres are the album, tag and genre files that list it
 * (`plugins/albums/docs/README.md`, `plugins/genres/docs/README.md`, `plugins/tags/docs/README.md`).
 * Pages still read a photo's albums, tags and genres under its `albums`, `tags` and `genres` keys,
 * which `withListedGroups` adds to every photo in the lists and the backend adds to the photo files
 * it answers with.
 */
const LISTED_KINDS = ["albums", "tags", "genres"] as const;

/**
 * The keys a photo's value of is kept in a file of its own, named by the photo's ID, rather than in
 * the photo file, by the kind that keeps them, with what a photo without a file has: a photo's
 * places are its `places-photos/<id>.json` (`plugins/places/docs/a-photos-places.md`), and its
 * custom lens its `lenses-photos/<id>.json` (`plugins/lenses/docs/README.md`), and its spotlight
 * focus points its `site-spotlight/<id>.json` (`plugins/site-spotlight/docs/README.md`).
 * `withListedGroups` adds them to every photo in the lists, and the backend to the photo files it answers with.
 */
const PHOTO_KEYS = [
  { key: "customLens", kind: "lensesphotos", empty: null },
  { key: "places", kind: "placesphotos", empty: [] },
  { key: "spotlight", kind: "sitespotlight", empty: null },
] as const;

/** The keys `withoutListedGroups` takes back out of a photo file. */
const ADDED_KEYS: readonly string[] = [...LISTED_KINDS, ...PHOTO_KEYS.map(({ key }) => key)];

/** The data of a file of groups that list their photos, as groups; empty when it wasn't read. */
function listingGroups(file: CombinedFile | undefined): ListingGroup[] {
  return (file?.data ?? []) as ListingGroup[];
}

/**
 * files' ALLPHOTOS.json with each photo given its groups of every kind in `LISTED_KINDS` and its
 * value of every key in `PHOTO_KEYS`.
 */
function withMembers<T extends CombinedFiles>(files: T): T {
  const photos = files.photos;
  if (!photos?.data) return files;
  const grouped = LISTED_KINDS.reduce(
    (entries, kind) =>
      withGroupMembers(entries as { id?: number }[], listingGroups(files[kind]), kind),
    photos.data,
  );
  const data = PHOTO_KEYS.reduce(
    (entries, { key, kind, empty }) =>
      withPhotoKey(
        entries as { id?: number }[],
        (files[kind]?.data ?? []) as PhotoKeyEntry[],
        key,
        empty,
      ),
    grouped,
  );
  return { ...files, photos: { ...photos, data } };
}

/**
 * data with each photo in its ALLPHOTOS.json lists given its albums, tags and genres from the album,
 * tag and genre lists, and its places from `PLACESPHOTOS.json`, at the same ref, so pages read them off the photo
 * as they always did.
 */
export function withListedGroups(data: CombinedData): CombinedData {
  return { ...data, base: withMembers(data.base), head: data.head && withMembers(data.head) };
}

/**
 * A photo file's data as the backend keeps it: without the keys of `LISTED_KINDS` and
 * `PHOTO_KEYS`, which the backend added when it answered. Anything else is returned as it is.
 */
export function withoutListedGroups(data: unknown): unknown {
  if (typeof data !== "object" || data === null || Array.isArray(data)) return data;
  const kept = Object.entries(data).filter(([key]) => !ADDED_KEYS.includes(key));
  return Object.fromEntries(kept);
}
