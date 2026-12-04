import { useMemo, useState } from "react";
import { notStoredPosts } from "#queries/not-stored";
import type { SocialCalendar } from "#queries/publish";
import { useChangedPhotoFiles, useCombinedData } from "#stores/combined-data";
import { useLocalEditsStore } from "#stores/local-edits";
import { instagramPostsByDay } from "#utils/social-post-days";
import {
  type SocialQueue,
  scheduledDaysFrom,
  socialQueue,
  withPostDays,
} from "#utils/social-queue";
import { photosByDay, unsavedFromEdits, withoutUndecided } from "#utils/social-schedule";
import { isoDate } from "@servenup/shared/utils/dates";

/**
 * The Instagram queue from today as the Instagram page has it: without Undecided photos, with the
 * dates not committed yet. A day counts when it's on the calendar or a photo has an Instagram post
 * on it in its Social media posts, planned or scheduled. shown is how many of the next photos to
 * list.
 */
export function useSocialQueue(calendar: SocialCalendar, shown: number): SocialQueue {
  const changed = useChangedPhotoFiles();
  const edits = useLocalEditsStore((state) => state.edits);
  // Read the clock once, as the calendar does.
  const [today] = useState(() => isoDate(new Date()));
  return useMemo(() => {
    const { photos } = withoutUndecided(calendar.photos, changed);
    const calendarDays = photosByDay(photos, unsavedFromEdits(edits));
    const byDay = withPostDays(calendarDays, photos, instagramPostsByDay(photos, changed));
    return socialQueue(byDay, today, shown);
  }, [calendar.photos, changed, edits, today, shown]);
}

/**
 * How many days in a row from today have an Instagram post marked scheduled, or a Not Stored post,
 * with the changes not committed yet and without Undecided photos. Planned posts and calendar
 * photos don't count.
 */
export function useScheduledInstagramDays(calendar: SocialCalendar): number {
  const changed = useChangedPhotoFiles();
  const { data } = useCombinedData();
  // Read the clock once, as the calendar does.
  const [today] = useState(() => isoDate(new Date()));
  return useMemo(() => {
    const notStored = notStoredPosts(data).map((post) => post.day);
    return scheduledDaysFrom(instagramPostsByDay(calendar.photos, changed), today, notStored);
  }, [calendar.photos, changed, data, today]);
}
