import { useMemo } from "react";
import { useCompareGroups } from "#hooks/use-compare-groups";
import { type AutogroupPhoto, autogroupPhotos } from "#utils/compare-autogroup";

// The photos the Compare and Quality Check tools go through, for the pipeline's Storybook stories
// (docs/storybook.md), read from the /api fixtures.

/** Every photo, as Quality Check lists them; empty until the photos are read. */
export function useStoryAutogroupPhotos(): AutogroupPhoto[] {
  const compare = useCompareGroups();
  return useMemo(
    () => autogroupPhotos(compare.photos, { scope: "all", skipGrouped: false }),
    [compare.photos],
  );
}
