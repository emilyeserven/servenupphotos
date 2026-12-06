import type { CalendarPhoto } from "#utils/instagram-files";
import type { DayPost } from "@servenup/client-pipeline/src/utils/social-post-days";
import { isoDate, parseIsoDate } from "@servenup/shared/utils/dates";

/** How the Instagram queue looks from today: the next photos and how long it lasts. */
export interface SocialQueue {
  /** The next scheduled photos from today on, soonest first, with their days. */
  next: { day: string; photo: CalendarPhoto }[];
  /** Days in a row from today with a photo scheduled, before the first empty day. */
  daysLeft: number;
  /** The last day of that run, or null when today is empty. */
  lastDay: string | null;
  /** Scheduled days after the first empty day. */
  later: number;
}

/** The day after day, as YYYY-MM-DD. */
function nextDay(day: string): string {
  const date = parseIsoDate(day);
  date.setDate(date.getDate() + 1);
  return isoDate(date);
}

/** How many days in a row from today are in days, and the last of them. */
function runFrom(days: { has: (day: string) => boolean }, today: string) {
  let day = today;
  let lastDay: string | null = null;
  let count = 0;
  while (days.has(day)) {
    lastDay = day;
    count += 1;
    day = nextDay(day);
  }
  return { daysLeft: count, lastDay };
}

/** The queue from today, given each scheduled day's photo; shown is how many photos to list. */
export function socialQueue(
  byDay: Map<string, CalendarPhoto>,
  today: string,
  shown: number,
): SocialQueue {
  const upcoming = [...byDay.entries()]
    .filter(([day]) => day >= today)
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([day, photo]) => ({ day, photo }));
  const run = runFrom(byDay, today);
  return { next: upcoming.slice(0, shown), ...run, later: upcoming.length - run.daysLeft };
}

/** The first of the posts' photos that the Instagram calendar read, by path. */
function firstReadPhoto(posts: DayPost[], byPath: Map<string, CalendarPhoto>) {
  return posts.map((post) => byPath.get(post.photo.path)).find((photo) => photo !== undefined);
}

/**
 * The calendar's photo for each day (byDay), with the days that only have an Instagram post, from
 * the photos' Social media posts (posts, by day), filled in with that post's photo. A day on the
 * calendar keeps its calendar photo.
 */
export function withPostDays(
  byDay: Map<string, CalendarPhoto>,
  photos: CalendarPhoto[],
  posts: Map<string, DayPost[]>,
): Map<string, CalendarPhoto> {
  const byPath = new Map(photos.map((photo) => [photo.path, photo]));
  const days = new Map(byDay);
  for (const [day, dayPosts] of posts) {
    const photo = firstReadPhoto(dayPosts, byPath);
    if (photo && !days.has(day)) days.set(day, photo);
  }
  return days;
}

/**
 * How many days in a row from today have an Instagram post marked scheduled (put on the site), from
 * each day's Instagram posts, or a Not Stored post (notStored, its days), which is on Instagram
 * already. A day with only planned posts, or only a calendar photo, ends the run.
 */
export function scheduledDaysFrom(
  posts: Map<string, DayPost[]>,
  today: string,
  notStored: Iterable<string> = [],
): number {
  const scheduled = new Set(
    [...posts]
      .filter(([, dayPosts]) => dayPosts.some((post) => post.status === "scheduled"))
      .map(([day]) => day),
  );
  for (const day of notStored) scheduled.add(day);
  return runFrom(scheduled, today).daysLeft;
}
