import { settingEntries, settingMutations } from "@servenup/client-pipeline/src/queries/data-files";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { type AlbumLayout, isAlbumLayout } from "@servenup/shared/utils/album-layouts";

/** Every album's layout file, as the next Commit will have them: ALBUMLAYOUTS.json with the changes since. */
const layoutFiles = settingEntries("albumlayouts", isAlbumLayout);

/** The layout file of the album with this ID, or undefined while it has no covers or layout. */
export function albumLayoutFor(
  data: CombinedData | undefined,
  id: string,
): AlbumLayout | undefined {
  return layoutFiles(data).find((file) => file.id === id);
}

/** Saves an album's covers and layout, new or changed, as a change waiting for Commit. */
export const saveAlbumLayoutMutation = settingMutations<AlbumLayout>(
  "albumlayouts",
  "album-layouts",
).save;
