import { mutationOptions } from "@tanstack/react-query";
import { settingEntries } from "@servenup/client-pipeline/src/queries/data-files";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { post, put } from "@servenup/client-pipeline/src/queries/request";
import {
  changesByKind,
  type PendingSave,
} from "@servenup/client-pipeline/src/queries/scan-changes";

/**
 * One photo's related photos file, `related-photos/<photo ID>.json`, which Commit combines into
 * RELATEDPHOTOS.json: what the portfolio's More like this drawer shows for the photo. The photo's
 * own JSON never names them.
 */
export interface RelatedFile {
  /** The photo's ID, which is also the file's name. */
  id: number;
  /** The photos picked by hand, in the order the drawer shows them first. */
  picked: number[];
  /** The note shown beside each picked photo, by its ID; ones without a note are left out. */
  notes: Record<string, string>;
  /** The photos Find related photos found, best first, shown after the picked ones. */
  similar: number[];
}

function isRelatedFile(value: unknown): value is RelatedFile {
  const file = value as Partial<RelatedFile> | null;
  return typeof file?.id === "number";
}

/** Every photo's related photos file, as the next Commit will have them: RELATEDPHOTOS.json with the changes since. */
const relatedFiles = settingEntries("relatedphotos", isRelatedFile);

/** The related photos file of the photo with this ID, or undefined while it has none. */
export function relatedFileFor(
  data: CombinedData | undefined,
  id: number | undefined,
): RelatedFile | undefined {
  return id === undefined ? undefined : relatedFiles(data).find((file) => file.id === id);
}

/** What Find related photos saved: a new list of related photos for each photo whose list changed. */
interface FindResult extends PendingSave {
  /** How many photo files were compared. */
  photoFiles: number;
  /** How many photos got a new list; the others already had it. */
  saved: number;
}

/** The photos picked by hand to show first in one photo's More like this drawer, by ID, in order. */
interface Picks {
  ids: number[];
  /** The note shown beside each picked photo, by its ID; ones without a note are left out. */
  notes: Record<string, string>;
}

/**
 * Works out every photo's most related photos on the backend and saves their IDs in each photo's
 * related photos file, as changes waiting for Commit.
 */
export const findSimilarPhotosMutation = mutationOptions({
  mutationKey: ["related-photos", "find"],
  meta: { saves: true, changes: (result) => changesByKind(result as FindResult) },
  mutationFn: () => post<FindResult>("/api/related-photos/find", {}),
});

/** Saves one photo's hand-picked related photos and their notes in its related photos file, as a change waiting for Commit. */
export const setPickedSimilarMutation = mutationOptions({
  mutationKey: ["related-photos", "picked"],
  meta: { saves: true, changes: (result) => changesByKind(result as PendingSave) },
  mutationFn: ({ id, ...picks }: Picks & { id: number }) =>
    put<PendingSave>(`/api/related-photos/${id}`, picks),
});
