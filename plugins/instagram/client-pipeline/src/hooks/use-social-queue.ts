import { useMemo, useState } from "react";
import { useInstagramFiles } from "#hooks/use-instagram-files";
import { withDays } from "#utils/instagram-files";
import { type SocialQueue, socialQueue, withPostDays } from "#utils/social-queue";
import { photosByDay } from "#utils/social-schedule";
import type { SocialCalendar } from "@servenup/client-pipeline/src/queries/publish";
import { useChangedPhotoFiles } from "@servenup/client-pipeline/src/stores/combined-data";
import { instagramPostsByDay } from "@servenup/client-pipeline/src/utils/social-post-days";
import { withoutUndecided } from "@servenup/client-pipeline/src/utils/social-schedule";
import { isoDate } from "@servenup/shared/utils/dates";

/**
 * The Instagram queue from today as the Instagram page has it: without Undecided photos, with the
 * days not committed yet. A day counts when it's on the calendar or a photo has an Instagram post
 * on it in its Social media posts, planned or scheduled. shown is how many of the next photos to
 * list.
 */
export function useSocialQueue(calendar: SocialCalendar, shown: number): SocialQueue {
  const changed = useChangedPhotoFiles();
  const { current } = useInstagramFiles();
  // Read the clock once, as the calendar does.
  const [today] = useState(() => isoDate(new Date()));
  return useMemo(() => {
    const photos = withDays(withoutUndecided(calendar.photos, changed).photos, current);
    const byDay = withPostDays(
      photosByDay(photos, {}),
      photos,
      instagramPostsByDay(photos, changed),
    );
    return socialQueue(byDay, today, shown);
  }, [calendar.photos, changed, current, today, shown]);
}
