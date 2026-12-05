import { photos } from "#utils/all-photos";
import type { Photo, PhotoImage } from "#utils/photos";

/** A photo that has its R2 image, as the views that draw photos take them. */
export type StoryImagePhoto = Photo & { image: PhotoImage };

/**
 * The committed photos that have an image, for Storybook stories of components that draw photos
 * (docs/storybook.md).
 */
export const storyPhotos: StoryImagePhoto[] = photos.filter(
  (photo): photo is StoryImagePhoto => photo.image !== undefined && photo.image !== null,
);

/** The first committed photo with an image, for a story that shows one photo. */
export const storyPhoto: StoryImagePhoto = storyPhotos[0]!;
