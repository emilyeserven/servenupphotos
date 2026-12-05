import { useMemo } from "react";
import { useCompareGroups } from "#hooks/use-compare-groups";
import { type DayPhoto, datedPhotos } from "#utils/timezone-shift-plan";

// The photos of one day for the pipeline's Storybook stories (docs/storybook.md) of the Timezone
// Shift tool, read from the /api fixtures.

/** The photos taken on the day with the most of them, and that day; none until they're read. */
export function useStoryDayPhotos(): { day: string; photos: DayPhoto[] } {
  const compare = useCompareGroups();
  return useMemo(() => {
    const photos = datedPhotos(compare.photos);
    const counts = new Map<string, number>();
    for (const photo of photos)
      counts.set(photo.clockTime.slice(0, 10), (counts.get(photo.clockTime.slice(0, 10)) ?? 0) + 1);
    const day = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "2026-09-22";
    return { day, photos: photos.filter((photo) => photo.clockTime.startsWith(day)) };
  }, [compare.photos]);
}
