import type { ContactSheetPhoto } from "#queries/contact-sheets";
import type { ComparePhoto } from "#utils/compare-groups";
import { isDraft, isHidden } from "#utils/drafts";
import { nameFinder } from "#utils/pasted-json";
import { CREATE_DATE, CUSTOM_DATE } from "#utils/photo-fields";
import { promptImageUrl } from "#utils/tag-prompt";

/** Which photos Autogroup asks about: every photo, or only the drafts. */
export type AutogroupScope = "all" | "drafts";

/** Which photos `autogroupPhotos` lists, as Quality Check and Re-Edit pick them too. */
export interface AutogroupPhotoOptions {
  scope: AutogroupScope;
  /** The IDs of the photos a plugin keeps off the portfolio (`useHiddenPhotos`), left out since their images may be gone. */
  hidden?: ReadonlySet<number>;
}

/**
 * A photo in a prompt that links photos (Autogroup's, Quality Check's, Re-Edit's): the photo, the name the
 * prompt calls it by, and its Small image.
 */
export interface AutogroupPhoto {
  photo: ComparePhoto;
  /** Its JSON file's name without `.json`, such as `20161216_092741`, unique to the photo. */
  key: string;
  /** The image the prompt links: its Small version, else its Medium one, else its original. */
  imageUrl: string;
  /** When it was taken, as `YYYY-MM-DD HH:MM:SS`, the custom date first, or "" without one. */
  takenAt: string;
}

/** The photo's JSON file name without its folder or `.json`, which the prompt calls it by. */
function autogroupKey(photo: ComparePhoto): string {
  const name = photo.file.path.split("/").at(-1) ?? photo.file.path;
  return name.replace(/\.json$/i, "");
}

/** When the photo was taken, as `YYYY-MM-DD HH:MM:SS`, the custom date first, or "" without one. */
function takenAt(data: Record<string, unknown>): string {
  const date = [data[CUSTOM_DATE], data[CREATE_DATE]].find(
    (value): value is string => typeof value === "string" && /^\d{4}[:-]\d{2}[:-]\d{2}/.test(value),
  );
  if (!date) return "";
  const day = date.slice(0, 10).replaceAll(":", "-");
  const time = /\d{2}:\d{2}(:\d{2})?/.exec(date.slice(10))?.[0];
  return time ? `${day} ${time}` : day;
}

/** The image the prompt links for the photo, or "" when it has none. */
function promptImage(photo: ComparePhoto): string {
  const images = photo.data.images as Record<string, unknown> | undefined;
  return promptImageUrl(images, photo.imageUrl ?? "");
}

/** Whether the photo is listed with these options: it isn't hidden and fits the scope. */
function wanted(photo: ComparePhoto, options: AutogroupPhotoOptions): boolean {
  if (options.hidden && isHidden(photo.data, options.hidden)) return false;
  return options.scope === "all" || isDraft(photo.data);
}

/** Oldest first, so photos taken together sit next to each other in the prompt. */
export function byTaken(a: AutogroupPhoto, b: AutogroupPhoto): number {
  if (a.takenAt !== b.takenAt) {
    if (!a.takenAt) return 1;
    if (!b.takenAt) return -1;
    return a.takenAt.localeCompare(b.takenAt);
  }
  return a.key.localeCompare(b.key, undefined, { numeric: true });
}

/** The photo as the prompt shows it, with its name, image and when it was taken. */
export function asPromptPhoto(photo: ComparePhoto): AutogroupPhoto {
  return {
    photo,
    key: autogroupKey(photo),
    imageUrl: promptImage(photo),
    takenAt: takenAt(photo.data),
  };
}

/** The photos as the prompt shows them, oldest first, leaving out ones without an image. */
function promptPhotos(photos: ComparePhoto[]): AutogroupPhoto[] {
  return photos
    .map(asPromptPhoto)
    .filter((entry) => entry.imageUrl !== "")
    .toSorted(byTaken);
}

/**
 * The photos a prompt can ask about, oldest first: the drafts or every photo, leaving out hidden
 * photos (their images may be gone) and photos without an image.
 */
export function autogroupPhotos(
  photos: ComparePhoto[],
  options: AutogroupPhotoOptions,
): AutogroupPhoto[] {
  return promptPhotos(photos.filter((photo) => wanted(photo, options)));
}

/** The photos as the contact sheets show them, in the order given. */
export function autogroupSheetPhotos(photos: AutogroupPhoto[]): ContactSheetPhoto[] {
  return photos.map((entry) => ({ label: entry.key, url: entry.imageUrl }));
}

/** Looks a photo up by the name the answer gave, its JSON file's name or its original file's name, with `matchName`. */
export function photoFinder(
  photos: AutogroupPhoto[],
): (name: string) => AutogroupPhoto | undefined {
  return nameFinder(photos, (entry) => [entry.key, entry.photo.file.photoName]);
}
