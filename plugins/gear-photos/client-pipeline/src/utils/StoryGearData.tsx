import type { ReactNode } from "react";
import { type BulkCrop, useBulkCrop } from "#hooks/use-bulk-crop";
import { gearFiles, type GearRow, gearRows } from "#queries/gear";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { shownPhotos } from "@servenup/client-pipeline/src/utils/place-seeds";
import type { GearFile } from "@servenup/gear-photos-shared/src/utils/gear-files";

// The gear pictures for the Gear Pictures plugin's Storybook stories (docs/storybook.md), read from
// the sample GEARPHOTOS.json like the page reads them.

/** What the stories get: the camera picture files, and the cameras as the page lists them. */
interface StoryGear {
  files: GearFile[];
  rows: GearRow[];
}

/** Draws `children` with the cameras and their picture files, once the combined lists are read. */
export function StoryGearData({ children }: { children: (gear: StoryGear) => ReactNode }) {
  const { data } = useCombinedData();
  if (!data) return null;
  const files = gearFiles(data).filter((file) => file.kind === "camera");
  return children({ files, rows: gearRows(shownPhotos(data), files, "camera") });
}

/** Draws `children` with the Crops card's state for the camera pictures. */
export function StoryBulkCrop({ children }: { children: (bulk: BulkCrop) => ReactNode }) {
  return <StoryGearData>{({ files }) => <Bulk files={files}>{children}</Bulk>}</StoryGearData>;
}

function Bulk({ files, children }: { files: GearFile[]; children: (bulk: BulkCrop) => ReactNode }) {
  return children(useBulkCrop(files));
}
