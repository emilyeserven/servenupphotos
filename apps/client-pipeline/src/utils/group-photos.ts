import type { GroupKind } from "#queries/organize";
import type { CombinedData, CombinedFiles } from "#queries/photos";
import { withPickedEntries } from "#utils/read-entries";
import { type AlbumPicker, albumPickers } from "@servenup/shared/utils/album-pickers";

/** An ALLPHOTOS.json entry, as far as the album and tag pages read it. */
export type CombinedPhoto = Record<string, unknown> & {
  images?: Record<string, unknown>;
};

/** The photos ALLPHOTOS.json lists, where it was read, and its page on GitHub. */
interface CurrentPhotos {
  photos: CombinedPhoto[];
  where: string;
  fileUrl?: string;
}

/**
 * ALLPHOTOS.json at the photo data pull request's head when one is open, so photos in flight are
 * included, or else on the base branch; undefined when it couldn't be read. Each photo also lists
 * the albums the switched-on plugins pick it for, such as the Smart Albums whose rules it matches,
 * as the portfolio will show it (`pickers`, the switched-on plugins' when left out).
 */
export function currentPhotos(
  data: CombinedData,
  pickers: readonly AlbumPicker[] = albumPickers(),
): CurrentPhotos | undefined {
  const known = worked.get(data);
  if (known?.pickers === pickers) return known.current;
  const raw = currentListedPhotos(data);
  if (!raw) return undefined;
  const current = { ...raw, photos: withPickedEntries(raw.photos, pickers) };
  worked.set(data, { pickers, current });
  return current;
}

/**
 * The photos already worked out for each read of the combined lists and the pickers they were
 * worked out with, since working out which Smart Albums each photo is in runs every one through
 * the portfolio's filters.
 */
const worked = new WeakMap<
  CombinedData,
  { pickers: readonly AlbumPicker[]; current: CurrentPhotos }
>();

/**
 * ALLPHOTOS.json as currentPhotos reads it, but with each photo listing only the albums its own
 * JSON lists, without the ones a plugin picks it for.
 */
export function currentListedPhotos(data: CombinedData): CurrentPhotos | undefined {
  return headPhotos(data) ?? basePhotos(data);
}

/** The combined lists currentPhotos reads ALLPHOTOS.json from, at the head or on the base branch. */
export function currentLists({ head, base }: CombinedData): CombinedFiles {
  return head?.photos.data ? head : base;
}

function headPhotos({ head }: CombinedData): CurrentPhotos | undefined {
  if (!head?.photos.data) return undefined;
  return {
    photos: head.photos.data.filter(isPhoto),
    where: headName(head.pullRequest.number),
    fileUrl: head.photos.fileUrl,
  };
}

/** The pull request numbered number, or the changes waiting for Commit with none open (0). */
function headName(number: number): string {
  return number === 0 ? "the changes waiting for Commit" : `the photo data pull request #${number}`;
}

function basePhotos({ base }: CombinedData): CurrentPhotos | undefined {
  if (!base.photos.data) return undefined;
  return {
    photos: base.photos.data.filter(isPhoto),
    where: base.branch,
    fileUrl: base.photos.fileUrl,
  };
}

function isPhoto(entry: unknown): entry is CombinedPhoto {
  return typeof entry === "object" && entry !== null && !Array.isArray(entry);
}

/** The album or tag IDs the photo lists under kind, each once. */
function photoIds(photo: CombinedPhoto, kind: GroupKind): string[] {
  const list = photo[kind];
  return Array.isArray(list) ? [...new Set(list.filter((id) => typeof id === "string"))] : [];
}

/** Whether the photo lists any of ids under kind. */
export function photoIn(photo: CombinedPhoto, kind: GroupKind, ids: ReadonlySet<string>): boolean {
  return photoIds(photo, kind).some((id) => ids.has(id));
}

/** How many photos list each album or tag under kind, by ID. */
export function photoCounts(photos: CombinedPhoto[], kind: GroupKind): Map<string, number> {
  const counts = new Map<string, number>();
  for (const id of photos.flatMap((photo) => photoIds(photo, kind))) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

/** A string field of the photo, trimmed, or undefined when it's empty or not a string. */
export function photoText(photo: CombinedPhoto, field: string): string | undefined {
  const value = photo[field];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/** A URL from the photo's images, or undefined when it has none. */
export function photoImage(photo: CombinedPhoto, name: string): string | undefined {
  const value = photo.images?.[name];
  return typeof value === "string" && value ? value : undefined;
}
