import { useMemo } from "react";
import type { AutogroupAnswer } from "#routes/compare/autogroup/-utils/autogroup-answer";
import { useStoryAutogroupPhotos } from "@servenup/client-pipeline/src/utils/story-compare";

/**
 * An Autogroup answer that makes one new group, merges two and removes one, from the photos the
 * /api fixtures list, for the Autogroup stories (docs/storybook.md).
 */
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
