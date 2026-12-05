import { useMemo } from "react";
import { useCompareGroups } from "#hooks/use-compare-groups";
import { type AutogroupPhoto, autogroupPhotos } from "#utils/compare-autogroup";
import type { AutogroupAnswer } from "#utils/compare-autogroup-answer";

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

/** An Autogroup answer that makes one new group, merges two and removes one, from the photos read. */
export function useStoryAutogroupAnswer(): AutogroupAnswer {
  const photos = useStoryAutogroupPhotos();
  return useMemo(() => {
    const group = (name: string, from: number) => ({ name, photos: photos.slice(from, from + 2) });
    return {
      groups: [{ ...group("Lanterns", 0), existing: false }],
      merges: [{ name: "Shrine gates", groups: [group("Gates", 2), group("Torii", 4)] }],
      removals: [{ group: group("Blurry", 6), reason: "The photos aren't alike." }],
      unknown: [],
      unknownGroups: [],
    };
  }, [photos]);
}
