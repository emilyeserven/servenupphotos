import type { SavedPhoto } from "#components/saved-photo-picker";
import type { SanitizedExif } from "#queries/exif";
import type { Group } from "#queries/organize";
import type { InFlightFileRead } from "#queries/photos";
import type { CombinedPhoto } from "#utils/group-photos";
import type { DayPost } from "#utils/social-post-days";
import committedPhotos from "@servenup/photo-data/photos/ALLPHOTOS.json";
import committedPlaces from "@servenup/photo-data/places/PLACES.json";
import { type Group as SharedGroup, albums, tags } from "@servenup/shared/utils/groups";
import type { Place } from "@servenup/shared/utils/place-entries";

// Sample data for the pipeline's Storybook stories (docs/storybook.md), from the committed photo
// data, so stories show real photos, albums and tags without the backend.

/** One committed photo's entry in ALLPHOTOS.json, as the pipeline reads it. */
type StoryEntry = CombinedPhoto & { id: number; file: string; title: string | null };

/** Every committed ALLPHOTOS.json entry. */
export const storyCombinedPhotos = committedPhotos as unknown as StoryEntry[];

/** A committed album or tag as the Organize pages read it, from its file in `folder`. */
function organizeGroup(group: SharedGroup, folder: string): Group {
  return {
    ...group,
    parent: group.parent ?? undefined,
    rules: group.rules ?? undefined,
    path: `apps/portfolio/src/data/${folder}/${group.id}.json`,
    fileUrl: "",
    inFlight: false,
  };
}

/** Every committed album, as the Organize pages read them. */
export const storyAlbums: Group[] = albums.map((album) => organizeGroup(album, "albums"));

/** Every committed tag, as the Organize pages read them. */
export const storyTags: Group[] = tags.map((tag) => organizeGroup(tag, "tags"));

/** The first committed album, for a story about one album. */
export const storyAlbum = storyAlbums[0]!;

/** The first committed tag, for a story about one tag. */
export const storyTag = storyTags[0]!;

/** The R2 image URL an entry has for a version, such as `thumbnail`. */
function imageOf(entry: StoryEntry, version: string): string | undefined {
  const url = entry.images?.[version];
  return typeof url === "string" ? url : undefined;
}

/** A committed photo as one of the photo data pull request's files, with nothing waiting for Commit. */
export function storyFile(index = 0): InFlightFileRead {
  const entry = storyCombinedPhotos[index % storyCombinedPhotos.length]!;
  const stem = entry.file.replace(/\.\w+$/, "");
  return {
    path: `apps/portfolio/src/data/photos/${stem}.json`,
    status: "modified",
    fileUrl: "",
    data: entry,
    base: entry,
    photoName: entry.file,
    imageUrl: imageOf(entry, "full"),
    imageKey: imageOf(entry, "key"),
  };
}

/** A committed photo as the saved-photo pickers list it. */
export function storySavedPhoto(index = 0): SavedPhoto {
  const file = storyFile(index);
  const entry = file.data as StoryEntry;
  return {
    path: file.path,
    name: entry.file,
    image: imageOf(entry, "thumbnail"),
    published: true,
    albums: (entry.albums as string[] | undefined) ?? [],
    file,
  };
}

/** The first dozen committed photos as the saved-photo pickers list them. */
export const storySavedPhotos: SavedPhoto[] = Array.from({ length: 12 }, (_, i) =>
  storySavedPhoto(i),
);

/** The first committed photo's saved fields, standing in for the EXIF read from its image. */
export const storySanitized = storyCombinedPhotos[0] as unknown as SanitizedExif;

/** A committed photo as a calendar of posts shows one post of it. */
export function storyDayPost(index = 0): DayPost {
  const file = storyFile(index);
  const entry = file.data as StoryEntry;
  return {
    photo: {
      path: file.path,
      data: entry,
      name: entry.title ?? entry.file,
      image: imageOf(entry, "thumbnail") ?? null,
      inFlight: false,
    },
    status: "planned",
    url: "https://www.instagram.com/p/story/",
  };
}

/** The committed places, as the place lists read them. */
export const storyPlaces = committedPlaces as unknown as Place[];
