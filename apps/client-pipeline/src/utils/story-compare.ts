import { useMemo } from "react";
import { useCompareGroups } from "#hooks/use-compare-groups";
import { type AutogroupPhoto, autogroupPhotos } from "#utils/compare-autogroup";

// The photos the Quality Check and Re-Edit tools go through (and the Compare plugin's Autogroup), for the pipeline's Storybook stories
// (docs/storybook.md), read from the /api fixtures.

/** Every photo, as Quality Check lists them; empty until the photos are read. */
export function useStoryAutogroupPhotos(): AutogroupPhoto[] {
  const compare = useCompareGroups();
  return useMemo(
    () => autogroupPhotos(compare.photos, { scope: "all" }),
    [compare.photos],
  );
}
