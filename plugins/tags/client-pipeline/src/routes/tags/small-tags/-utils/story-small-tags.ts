import type { TagLibraryExport } from "#queries/tag-library";
import { type SmallTag, smallTags } from "#routes/tags/small-tags/-utils/small-tags";
import { storyCombinedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

// A sample tag library for the pipeline's Storybook stories (docs/storybook.md) of the Small Tags
// page.

const [first, second] = storyCombinedPhotos;

/** A tag library with one tag on two photos and one on a single photo. */
export const storyTagLibrary: TagLibraryExport = {
  tags: [
    { tag: "night", description: "Photos taken after dark.", parent: "", photos: 2 },
    { tag: "volleyball", description: "", parent: "", photos: 1 },
  ],
  photos: [first!, second!].map((photo, i) => ({
    photo: photo.file,
    path: `apps/portfolio/src/data/photos/${photo.file.replace(/\.\w+$/, "")}.json`,
    id: photo.id,
    title: photo.title ?? "",
    city: "Kyoto",
    country: "Japan",
    places: [],
    genres: [],
    albums: [],
    tags: i === 0 ? ["night", "volleyball"] : ["night"],
    notes: "",
  })),
  unreadable: [],
  minPhotos: 3,
};

/** The tag on a single photo, as the Small Tags page lists it. */
export const storySmallTag: SmallTag = smallTags(storyTagLibrary).find(
  (tag) => tag.tag === "volleyball",
) ?? {
  ...storyTagLibrary.tags[1]!,
  shown: 1,
  children: [],
  tagged: storyTagLibrary.photos.slice(0, 1),
};
