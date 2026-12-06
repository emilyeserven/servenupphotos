import type { SavedPhoto } from "#components/saved-photo-picker";
import type { BulkTagPhoto } from "#queries/bulk-tags";
import type { Bin, ColorAnalysis, ExifResponse, SanitizedExif } from "#queries/exif";
import type { Group } from "#queries/organize";
import type { InFlightFileRead } from "#queries/photos";
import type { CombinedPhoto } from "#utils/group-photos";
import type { DayPost } from "#utils/social-post-days";
import committedAlbums from "@servenup/photo-data/albums/ALLALBUMS.json";
import committedPhotos from "@servenup/photo-data/photos/ALLPHOTOS.json";
import committedPhotoPlaces from "@servenup/photo-data/places-photos/PLACESPHOTOS.json";
import committedPlaces from "@servenup/photo-data/places/PLACES.json";
import committedTags from "@servenup/photo-data/tags/ALLTAGS.json";
import { type PhotoKeyEntry, withPhotoKey } from "@servenup/shared/utils/photo-keys";
import type { Place } from "@servenup/shared/utils/place-entries";

// Sample data for the pipeline's Storybook stories (docs/storybook.md), from the committed photo
// data, so stories show real photos, albums and tags without the backend.

/** One committed photo's entry in ALLPHOTOS.json, as the pipeline reads it. */
type StoryEntry = CombinedPhoto & { id: number; file: string; title: string | null };

/** Every committed ALLPHOTOS.json entry, each with its places from PLACESPHOTOS.json. */
export const storyCombinedPhotos = withPhotoKey(
  committedPhotos as unknown as StoryEntry[],
  committedPhotoPlaces as PhotoKeyEntry[],
  "places",
);

/** A committed album or tag as the Organize pages read it, from its file in `folder`. */
function organizeGroup(group: object, folder: string): Group {
  const read = group as Group & { parent?: string | null };
  return {
    ...read,
    parent: read.parent ?? undefined,
    path: `apps/portfolio/src/data/${folder}/${read.id}.json`,
    fileUrl: "",
    inFlight: false,
  };
}

/** Every committed album, as the Organize pages read them. */
export const storyAlbums: Group[] = (committedAlbums as object[]).map((album) =>
  organizeGroup(album, "albums"),
);

/** Every committed tag, as the Organize pages read them. */
export const storyTags: Group[] = (committedTags as object[]).map((tag) =>
  organizeGroup(tag, "tags"),
);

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

/** A 1600 × 1067 JPEG drawn in the browser, standing in for a photo the user picked to upload. */
export async function storyImageFile(): Promise<File> {
  const canvas = new OffscreenCanvas(1600, 1067);
  const context = canvas.getContext("2d")!;
  const sky = context.createLinearGradient(0, 0, 0, 1067);
  sky.addColorStop(0, "#f3a76b");
  sky.addColorStop(0.6, "#7a5c8f");
  sky.addColorStop(1, "#1f2a44");
  context.fillStyle = sky;
  context.fillRect(0, 0, 1600, 1067);
  context.fillStyle = "#11131c";
  context.fillRect(0, 760, 1600, 307);
  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.9 });
  return new File([blob], "DSCF1234.jpg", { type: "image/jpeg" });
}

/** A committed photo as the bulk tools (Bulk Tagging, Alt Text, Album Suggestions) list it. */
export function storyBulkTagPhoto(index = 0): BulkTagPhoto {
  const file = storyFile(index);
  return {
    path: file.path,
    name: file.photoName,
    data: file.data as Record<string, unknown>,
    related: [],
  };
}

/** Color bins with these colors, each a bigger share than the last. */
function storyBins(hexes: string[]): Bin[] {
  return hexes.map((hex, i) => ({
    from: i * 10,
    to: i * 10 + 10,
    hex,
    share: (i + 1) / (hexes.length * 3),
  }));
}

/** A photo's color analysis, mostly blue with some orange. */
export const storyColors: ColorAnalysis = {
  average: { hex: "#6b7c8f", lab: { l: 51, a: -2, b: -10 }, hcl: { h: 250, c: 12, l: 51 } },
  buckets: [
    { name: "blue", hex: "#3b82f6", share: 0.42 },
    { name: "orange", hex: "#f97316", share: 0.18 },
    { name: "green", hex: "#22c55e", share: 0.1 },
  ],
  neutrals: { share: 0.3, histogram: storyBins(["#111", "#555", "#999", "#ddd"]) },
  lightness: 51,
  chroma: 24,
  peakChroma: 61,
  samples: 4096,
  raw: {
    spaces: [
      {
        name: "LCh",
        channels: [
          { name: "L", min: 2, p5: 10, median: 50, mean: 51, p95: 90, max: 99, stdDev: 20 },
        ],
      },
    ],
    histograms: {
      hue: storyBins(["#f00", "#ff0", "#0f0", "#0ff", "#00f"]),
      lightness: storyBins(["#111", "#777", "#eee"]),
      chroma: storyBins(["#888", "#a77", "#c44"]),
      saturation: storyBins(["#888", "#a77", "#c44"]),
    },
  },
};

/** What reading a picked photo's EXIF answers: the first committed photo's fields and colors. */
export const storyExifResponse: ExifResponse = {
  file: "DSCF1234.jpg",
  exif: { Make: "FUJIFILM", Model: "X-T5", ImageWidth: 1600, ImageHeight: 1067 },
  sanitized: storySanitized,
  colors: storyColors,
};

/** Every committed photo by its ID, as the album layout editor looks them up. */
export const storyPhotosById: ReadonlyMap<number, CombinedPhoto> = new Map(
  storyCombinedPhotos.map((photo) => [photo.id, photo]),
);

/** The IDs of the first few committed photos, for a sample album layout. */
export const storyPhotoIds = storyCombinedPhotos.slice(0, 6).map((photo) => photo.id);
