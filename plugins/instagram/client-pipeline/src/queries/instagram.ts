import { mutationOptions } from "@tanstack/react-query";
import { settingEntries } from "@servenup/client-pipeline/src/queries/data-files";
import { put } from "@servenup/client-pipeline/src/queries/request";
import {
  changesByKind,
  type PendingSave,
} from "@servenup/client-pipeline/src/queries/scan-changes";

/**
 * One photo's file of the Instagram plugin, `instagram/<photo ID>.json`, combined into
 * INSTAGRAM.json: its day on the Instagram calendar and its Grid Anchor. A photo with neither has
 * no file, and the photo's own JSON never names them.
 */
export interface InstagramPhotoFile {
  /** The photo's ID, which is also the file's name. */
  id: number;
  /** The day the photo is planned to go up, as YYYY-MM-DD, or null when it isn't on the calendar. */
  day: string | null;
  /** Whether the photo is the Grid Anchor: it and the photos just before it make one row of the feed. */
  gridAnchor: boolean;
  /** The optional name of the row the photo ends, or null when it has none. */
  gridGroupName: string | null;
}

function isInstagramPhotoFile(value: unknown): value is InstagramPhotoFile {
  const file = value as Partial<InstagramPhotoFile> | null;
  return typeof file?.id === "number";
}

/** Every photo's Instagram file, as the given combined lists have them. */
export const instagramPhotoFiles = settingEntries("instagram", isInstagramPhotoFile);

/**
 * Saves the photos' Instagram files in one step, such as two photos swapping days, as changes
 * waiting for Commit. A file with no day, no Grid Anchor and no group name is removed.
 */
export const saveInstagramPhotosMutation = mutationOptions({
  mutationKey: ["instagram", "photos"],
  scope: { id: "photo-data-entries" },
  meta: { saves: true, changes: (result) => changesByKind(result as PendingSave) },
  mutationFn: (photos: InstagramPhotoFile[]) =>
    put<PendingSave>("/api/instagram/photos", { photos }),
});
