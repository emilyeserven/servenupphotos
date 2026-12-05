import type { SocialPhoto } from "#queries/publish";
import { isSetAside } from "#utils/drafts";

/** The photo's title, or its file name without the extension. */
export function photoName(photo: SocialPhoto): string {
  return photo.title?.trim() || photo.file.replace(/\.[^.]*$/, "") || photo.path;
}

/** The photo's JSON with its last change waiting for Commit or local edit made, if any. */
export function currentData(photo: SocialPhoto, changed: Map<string, unknown>): unknown {
  return changed.has(photo.path) ? changed.get(photo.path) : photo.data;
}

/**
 * The photos the Instagram page offers: every one but those set aside as Undecided, with the
 * changes not committed yet (changed, by path) counted, so a photo marked Undecided on Photos in
 * Flight leaves the page right away. undecided is how many were left out.
 */
export function withoutUndecided(photos: SocialPhoto[], changed: Map<string, unknown>) {
  const shown = photos.filter((photo) => !isSetAside(currentData(photo, changed)));
  return { photos: shown, undecided: photos.length - shown.length };
}
