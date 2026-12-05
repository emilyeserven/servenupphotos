import type { GalleryFile } from "#components/gallery/gallery-files";
import type { PublishedFile } from "#queries/photos";
import { storyFile } from "#utils/story-data";

// Photo files as the Gallery lists them, for the pipeline's Storybook stories (docs/storybook.md).

/** The committed photo at `index` as a file on the base branch. */
export function storyPublishedFile(index = 0): PublishedFile {
  return { ...storyFile(index), status: "published" };
}

/** The committed photo at `index` as a Gallery tile shows it. */
export function storyGalleryFile(index = 0): GalleryFile {
  const file = storyPublishedFile(index);
  return {
    ...file,
    edited: file.data,
    kind: "published",
    name: file.photoName,
    r2Url: file.imageUrl,
    onBase: true,
  };
}

/** The first twelve committed photos as the Gallery lists them. */
export const storyGalleryFiles: GalleryFile[] = Array.from({ length: 12 }, (_, i) =>
  storyGalleryFile(i),
);
