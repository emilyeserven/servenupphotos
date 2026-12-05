import type { R2ExifPhoto } from "#queries/r2-exif";
import { storyFile } from "#utils/story-data";

// A sample R2 EXIF result for the pipeline's Storybook stories (docs/storybook.md).

const file = storyFile(0);

/** A photo whose R2 image says a different city and camera than its JSON, edited once before. */
export const storyR2ExifPhoto: R2ExifPhoto = {
  path: file.path,
  fileUrl: "",
  key: file.imageKey ?? "photos/DSCF1234.jpg",
  title: "Lanterns at dusk",
  thumbnail: file.imageUrl ?? "",
  mismatches: [
    { field: "city", photo: "Kyoto", r2: "Osaka", source: "custom" },
    { field: "camera", photo: "FUJIFILM X-T5", r2: null, source: "override" },
  ],
  edits: [{ date: "2026-11-30", fields: [{ field: "country", from: null, to: "Japan" }] }],
};
