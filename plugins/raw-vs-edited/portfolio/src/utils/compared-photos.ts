import { shownOriginals } from "virtual:raw-vs-edited";
import type { OriginalCrop } from "@servenup/raw-vs-edited-shared/src/utils/unedited-original";
import { photos } from "@servenup/shared/utils/all-photos";
import { parseImage, type PhotoImage } from "@servenup/shared/utils/photo-image";
import type { Photo } from "@servenup/shared/utils/photos";

/** A photo's unedited original as the page draws it: its resized versions, and the part the edit shows. */
export type OriginalImage = PhotoImage & { crop: OriginalCrop | null };

/** A photo with both its edit and its unedited original to show. */
export type ComparedPhoto = Photo & { image: PhotoImage; original: OriginalImage };

/** The photo's shown original as the page draws it, or null when the portfolio may not show one. */
export function originalOf(id: number): OriginalImage | null {
  const entry = shownOriginals[String(id)];
  if (!entry) return null;
  const image = parseImage(entry);
  return image ? { ...image, crop: entry.crop ?? null } : null;
}

/** The photos whose unedited original is shown on the portfolio, newest first. */
export const comparedPhotos: ComparedPhoto[] = photos
  .flatMap((photo) => {
    const original = originalOf(photo.id);
    return photo.image && original ? [{ ...photo, image: photo.image, original }] : [];
  })
  .toSorted((a, b) => b.takenAt.getTime() - a.takenAt.getTime());
