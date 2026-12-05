import type { CalendarPhoto } from "#utils/instagram-files";
import { photoName } from "@servenup/client-pipeline/src/utils/social-schedule";

/** The type a photo dragged between Instagram calendar days (or Social Feed tiles) carries its file path under. */
export const PHOTO_DRAG_TYPE = "application/x-photo-path";

/** Photo file path → its day on the calendar since the last commit; a path that's missing keeps its committed one. */
export type Unsaved = Record<string, string | null>;

/** The photo's day on the calendar with the ones moved since the last commit applied. */
export function dateOf(unsaved: Unsaved, photo: CalendarPhoto): string | null {
  if (!(photo.path in unsaved)) return photo.day;
  return unsaved[photo.path] ?? null;
}

/** Each scheduled day's photo. */
export function photosByDay(photos: CalendarPhoto[], unsaved: Unsaved): Map<string, CalendarPhoto> {
  const map = new Map<string, CalendarPhoto>();
  for (const photo of photos) {
    const date = dateOf(unsaved, photo);
    if (date) map.set(date, photo);
  }
  return map;
}

/**
 * The unsaved dates with photo moved to day (null takes it off the calendar). A photo already on
 * day swaps to the day photo came from.
 */
export function moveToDay(
  unsaved: Unsaved,
  byDay: Map<string, CalendarPhoto>,
  photo: CalendarPhoto,
  day: string | null,
): Unsaved {
  const from = dateOf(unsaved, photo);
  const next: Unsaved = { ...unsaved, [photo.path]: day };
  const occupant = day === null ? undefined : byDay.get(day);
  if (occupant && occupant.path !== photo.path) next[occupant.path] = from;
  return next;
}

/**
 * The photos matching search, in flight ones included, and scheduled ones only with
 * showScheduled: ones eligible for social media first, then ones not scheduled yet, then by name.
 */
export function pickerChoices(
  photos: CalendarPhoto[],
  unsaved: Unsaved,
  search: string,
  showScheduled: boolean,
) {
  const query = search.trim().toLowerCase();
  const matches = (photo: CalendarPhoto) =>
    `${photoName(photo)} ${photo.file}`.toLowerCase().includes(query);
  const scheduled = (photo: CalendarPhoto) => Number(dateOf(unsaved, photo) !== null);
  return photos
    .filter((photo) => matches(photo) && (showScheduled || !scheduled(photo)))
    .toSorted(
      (a, b) =>
        Number(b.isSocialMediaEligible) - Number(a.isSocialMediaEligible) ||
        scheduled(a) - scheduled(b) ||
        photoName(a).localeCompare(photoName(b)),
    );
}
