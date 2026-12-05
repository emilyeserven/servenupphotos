import { mutationOptions } from "@tanstack/react-query";
import { isOriginalFile, type OriginalEntry, type OriginalFile } from "#utils/unedited-original";
import { settingEntries } from "@servenup/client-pipeline/src/queries/data-files";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { del, put } from "@servenup/client-pipeline/src/queries/request";
import {
  changesByKind,
  type PendingSave,
} from "@servenup/client-pipeline/src/queries/scan-changes";

/** Every photo's unedited original file, as the next Commit will have them: RAWVSEDITED.json with the changes since. */
const originalFiles = settingEntries("rawvsedited", isOriginalFile);

/** The unedited original file of the photo with this ID, or undefined while it has none. */
export function originalFileFor(
  data: CombinedData | undefined,
  id: number | undefined,
): OriginalFile | undefined {
  return id === undefined ? undefined : originalFiles(data).find((file) => file.id === id);
}

/** Saves a photo's unedited original in its file, new or in place of the one it had, as a change waiting for Commit. */
export const saveOriginalMutation = mutationOptions({
  mutationKey: ["raw-vs-edited", "save"],
  meta: { saves: true, changes: (result) => changesByKind(result as PendingSave) },
  mutationFn: ({ id, original }: { id: number; original: OriginalEntry }) =>
    put<PendingSave>(`/api/raw-vs-edited/${id}`, original),
});

/** Takes a photo's unedited original off it by removing its file, as a change waiting for Commit; its images stay in R2. */
export const removeOriginalMutation = mutationOptions({
  mutationKey: ["raw-vs-edited", "remove"],
  meta: { saves: true, changes: (result) => changesByKind(result as PendingSave) },
  mutationFn: (id: number) => del<PendingSave>(`/api/raw-vs-edited/${id}`),
});

/** The R2 key of every unedited original, as the next Commit will have them, for Explore Bucket. */
export function originalKeys(data: CombinedData | undefined): string[] {
  return originalFiles(data).flatMap(({ images }) =>
    typeof images.key === "string" && images.key ? [images.key] : [],
  );
}
