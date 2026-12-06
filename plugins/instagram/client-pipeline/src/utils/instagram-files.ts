import type { InstagramPhotoFile } from "#queries/instagram";
import type { Unsaved } from "#utils/social-schedule";
import type { SocialCalendar, SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import { photoIdOf } from "@servenup/client-pipeline/src/utils/photo-id";

/** A photo file as the Instagram calendar shows it: with its day on the calendar as last committed. */
export interface CalendarPhoto extends SocialPhoto {
  /** The day the committed Instagram files have the photo on, as YYYY-MM-DD, or null. */
  day: string | null;
}

/** Every photo file as the Instagram calendar shows them, each with its committed day. */
export interface CalendarFiles extends Omit<SocialCalendar, "photos"> {
  photos: CalendarPhoto[];
}

/** Each photo's Instagram file, by photo ID. */
export type FilesById = ReadonlyMap<number, InstagramPhotoFile>;

/** The Instagram files by photo ID. */
export function filesById(files: InstagramPhotoFile[]): FilesById {
  return new Map(files.map((file) => [file.id, file]));
}

/** The photo's Instagram file in byId, or undefined while it has none (or no ID). */
export function fileOf(photo: Pick<SocialPhoto, "data">, byId: FilesById) {
  const id = photoIdOf(photo);
  return id === undefined ? undefined : byId.get(id);
}

/** Each photo on the Instagram calendar's day, by photo ID. */
export function daysById(files: InstagramPhotoFile[]): Map<number, string> {
  return new Map(files.flatMap((file) => (file.day ? [[file.id, file.day] as const] : [])));
}

/** The photos with their days on the calendar from the committed files (committed, by photo ID). */
export function withDays(photos: SocialPhoto[], committed: FilesById): CalendarPhoto[] {
  return photos.map((photo) => ({ ...photo, day: fileOf(photo, committed)?.day ?? null }));
}

/** The calendar with each photo's committed day. */
export function calendarWithDays(calendar: SocialCalendar, committed: FilesById): CalendarFiles {
  return { ...calendar, photos: withDays(calendar.photos, committed) };
}

/**
 * The days moved since the last commit, by photo file path: each photo whose day in the files as
 * the next Commit will have them (current) isn't its committed one.
 */
export function unsavedDays(photos: CalendarPhoto[], current: FilesById): Unsaved {
  const unsaved: Unsaved = {};
  for (const photo of photos) {
    const day = fileOf(photo, current)?.day ?? null;
    if (day !== photo.day) unsaved[photo.path] = day;
  }
  return unsaved;
}

/** The photo's Instagram file as it is now, or an empty one for a photo with an ID but none. */
function currentFile(photo: SocialPhoto, current: FilesById): InstagramPhotoFile | undefined {
  const id = photoIdOf(photo);
  if (id === undefined) return undefined;
  return current.get(id) ?? { id, day: null, gridAnchor: false, gridGroupName: null };
}

/**
 * The Instagram files to save for changes, each a photo with what changes in its file, made over
 * the files as they are now (current). Photos without an ID yet, and changes that change nothing,
 * are left out.
 */
export function changedFiles(
  changes: { photo: SocialPhoto; change: Partial<Omit<InstagramPhotoFile, "id">> }[],
  current: FilesById,
): InstagramPhotoFile[] {
  return changes.flatMap(({ photo, change }) => {
    const file = currentFile(photo, current);
    if (!file) return [];
    const next = { ...file, ...change };
    return JSON.stringify(next) === JSON.stringify(file) ? [] : [next];
  });
}

/** The files that put the photos on the days in next (null takes one off the calendar). */
export function dayFiles(photos: SocialPhoto[], next: Unsaved, current: FilesById) {
  const changes = photos
    .filter((photo) => photo.path in next)
    .map((photo) => ({ photo, change: { day: next[photo.path] ?? null } }));
  return changedFiles(changes, current);
}
