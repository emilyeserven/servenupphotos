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
    const day = busiestDay(photos);
    return { day, photos: photos.filter((photo) => photo.clockTime.startsWith(day)) };
  }, [compare.photos]);
}

/** How many photos were taken on each day, by the day's `YYYY-MM-DD`. */
function dayCounts(photos: DayPhoto[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const photo of photos) {
    const day = photo.clockTime.slice(0, 10);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return counts;
}

/** The day with the most photos, or a sample day when there are none. */
function busiestDay(photos: DayPhoto[]): string {
  const [top] = [...dayCounts(photos)].sort((a, b) => b[1] - a[1]);
  return top ? top[0] : "2026-09-22";
}
