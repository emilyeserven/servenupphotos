import type { CompareMark } from "#utils/group-files";
import type { ComparePhoto } from "@servenup/client-pipeline/src/utils/compare-groups";
import { comparePhotoName } from "@servenup/client-pipeline/src/utils/compare-groups";

/**
 * Where `markedPhotos` puts a photo's compare marks in its data, so the plugin reads a photo's
 * group, winner and Unselected Photos mark beside its title and images: the group's name or `null`,
 * `true` for a winner, and the `Unselected` mark or `null`. The photo files themselves never have
 * them; they're read from the plugin's group files (`compare/<group ID>.json`).
 */
const GROUP = "compareGroup";
/** See `GROUP`: `true` for one of its group's winners. */
const WINNER = "compareWinner";
/** See `GROUP`: the photo's Unselected Photos mark, or `null`. */
export const UNSELECTED = "unselected";

/** A compare group: its name and its photos, in name order. */
export interface CompareGroup {
  name: string;
  photos: ComparePhoto[];
}

/** The photo's ID, when its JSON has one. */
function idOf(photo: ComparePhoto): number | undefined {
  return typeof photo.data.id === "number" ? photo.data.id : undefined;
}

/**
 * The photos, each with its compare marks from marks merged into its data (see `GROUP`), so every
 * helper reads them from `photo.data`. A photo without an ID, or one never marked, has none.
 */
export function markedPhotos(
  photos: ComparePhoto[],
  marks: ReadonlyMap<number, CompareMark>,
): ComparePhoto[] {
  return photos.map((photo) => {
    const id = idOf(photo);
    const mark = id === undefined ? undefined : marks.get(id);
    return {
      ...photo,
      data: {
        ...photo.data,
        [GROUP]: mark?.group ?? null,
        [WINNER]: mark?.winner ?? false,
        [UNSELECTED]: mark?.unselected ?? null,
      },
    };
  });
}

/** The compare group named in the photo's data, trimmed, or undefined when it's in none. */
export function compareGroupOf(data: unknown): string | undefined {
  const group = (data as Record<string, unknown> | null | undefined)?.[GROUP];
  return typeof group === "string" && group.trim() ? group.trim() : undefined;
}

/** Whether the photo is picked as one of its compare group's winners. */
export function isWinner(photo: ComparePhoto): boolean {
  return photo.data[WINNER] === true;
}

/** The compare groups the photos are in, by name, each with its photos in name order. */
export function compareGroups(photos: ComparePhoto[]): CompareGroup[] {
  const byName = new Map<string, ComparePhoto[]>();
  for (const photo of photos) {
    const name = compareGroupOf(photo.data);
    if (name) byName.set(name, [...(byName.get(name) ?? []), photo]);
  }
  return [...byName]
    .map(([name, members]) => ({ name, photos: members.toSorted(byPhotoName) }))
    .toSorted((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

function byPhotoName(a: ComparePhoto, b: ComparePhoto): number {
  return comparePhotoName(a).localeCompare(comparePhotoName(b), undefined, { numeric: true });
}

/** The group's winners: the photos picked to post, none until one is. */
export function winnersOf(group: CompareGroup): ComparePhoto[] {
  return group.photos.filter(isWinner);
}

/** The group's photos that aren't winners. */
export function losersOf(group: CompareGroup): ComparePhoto[] {
  return group.photos.filter((photo) => !isWinner(photo));
}
