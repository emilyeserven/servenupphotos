import type { CombinedData, CombinedFile, CombinedFiles } from "#queries/photos";
import { type ListingGroup, withGroupMembers } from "@servenup/shared/utils/group-members";

/**
 * The kinds whose files list their photos, rather than each photo file listing them: a photo's
 * albums, tags and genres are the album, tag and genre files that list it
 * (`plugins/albums/docs/README.md`, `plugins/genres/docs/README.md`, `plugins/tags/docs/README.md`).
 * Pages still read a photo's albums, tags and genres under its `albums`, `tags` and `genres` keys,
 * which `withListedGroups` adds to every photo in the lists and the backend adds to the photo files
 * it answers with.
 */
const LISTED_KINDS = ["albums", "tags", "genres"] as const;

/** The data of a file of groups that list their photos, as groups; empty when it wasn't read. */
function listingGroups(file: CombinedFile | undefined): ListingGroup[] {
  return (file?.data ?? []) as ListingGroup[];
}

/** files' ALLPHOTOS.json with each photo given its groups of every kind in `LISTED_KINDS`. */
function withMembers<T extends CombinedFiles>(files: T): T {
  const photos = files.photos;
  if (!photos?.data) return files;
  const data = LISTED_KINDS.reduce(
    (entries, kind) =>
      withGroupMembers(entries as { id?: number }[], listingGroups(files[kind]), kind),
    photos.data,
  );
  return { ...files, photos: { ...photos, data } };
}

/**
 * data with each photo in its ALLPHOTOS.json lists given its albums, tags and genres from the album,
 * tag and genre lists at the same ref, so pages read them off the photo as they always did.
 */
export function withListedGroups(data: CombinedData): CombinedData {
  return { ...data, base: withMembers(data.base), head: data.head && withMembers(data.head) };
}

/**
 * A photo file's data as the backend keeps it: without the keys of `LISTED_KINDS`, which the
 * backend added when it answered. Anything else is returned as it is.
 */
export function withoutListedGroups(data: unknown): unknown {
  if (typeof data !== "object" || data === null || Array.isArray(data)) return data;
  const kept = Object.entries(data).filter(
    ([key]) => !(LISTED_KINDS as readonly string[]).includes(key),
  );
  return Object.fromEntries(kept);
}
