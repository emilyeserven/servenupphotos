import type { CombinedFiles } from "#queries/photos";
import type { CombinedPhoto } from "#utils/group-photos";
import type { AlbumPicker } from "@servenup/shared/utils/album-pickers";
import type { Group } from "@servenup/shared/utils/groups";
import { type Photo, photosFromData } from "@servenup/shared/utils/photos";

/** A photo JSON entry as the portfolio reads it. */
type PhotoData = Parameters<typeof photosFromData>[0][number];

/** The ID an entry goes by here: its own, or a negative one when it has none or shares one. */
function uniqueId(id: unknown, index: number, seen: Set<number>): number {
  const own = typeof id === "number" && !seen.has(id) ? id : -(index + 1);
  seen.add(own);
  return own;
}

/** The objects in a combined list, such as ALLALBUMS.json's albums. */
function listOf<T>(data: unknown[] | undefined): T[] {
  return (data ?? []).filter((item) => typeof item === "object" && item !== null) as T[];
}

/** The albums (ALLALBUMS.json) in the combined lists, as the portfolio reads them. */
export function albumsOf(files: Pick<CombinedFiles, "albums">): Group[] {
  return listOf<Group>(files.albums.data);
}

/** ALLPHOTOS.json's entries as the portfolio reads them, and which entry each photo is, by its ID. */
interface ReadEntries {
  photos: Photo[];
  ids: number[];
}

/**
 * The entries as the portfolio reads them, each in the albums pickers put it in (the switched-on
 * plugins' when left out, such as Smart Albums), and the ID each entry goes by.
 */
export function readEntries(
  entries: CombinedPhoto[],
  pickers?: readonly AlbumPicker[],
): ReadEntries {
  const seen = new Set<number>();
  const ids = entries.map((entry, index) => uniqueId(entry.id, index, seen));
  const data = entries.map((entry, index) => ({ ...entry, id: ids[index] }) as PhotoData);
  return { photos: photosFromData(data, pickers), ids };
}

/**
 * ALLPHOTOS.json's entries, each with the IDs of the albums pickers put it in added to its
 * `albums`, such as the Smart Albums whose rules it matches, so an album's page and counts follow
 * them as soon as they're saved. The portfolio does the same with its own data when it loads. An
 * entry with no date can't be placed in time, so no picker puts it in an album.
 */
export function withPickedEntries(
  entries: CombinedPhoto[],
  pickers: readonly AlbumPicker[],
): CombinedPhoto[] {
  const pickedIds = new Set(pickers.flatMap((picker) => [...picker.ids]));
  if (pickedIds.size === 0) return entries;
  const { photos, ids } = readEntries(entries, pickers);
  const read = new Map(photos.map((photo) => [photo.id, photo.albums]));
  return entries.map((entry, index) =>
    withAlbums(entry, read.get(ids[index] as number), pickedIds),
  );
}

/**
 * The entry with albums as its `albums`, or, for one the portfolio can't read, its own without the
 * picked albums in pickedIds, since only their plugin puts a photo in one.
 */
function withAlbums(
  entry: CombinedPhoto,
  albums: string[] | undefined,
  pickedIds: ReadonlySet<string>,
): CombinedPhoto {
  if (albums) return { ...entry, albums };
  const own = Array.isArray(entry.albums) ? entry.albums : [];
  return { ...entry, albums: own.filter((id) => !pickedIds.has(id)) };
}
