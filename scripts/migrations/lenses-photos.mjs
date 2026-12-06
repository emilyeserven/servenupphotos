// Moves each photo's custom lens out of its photo file and into the Custom Lenses plugin's own file
// for it, `lenses-photos/<photo id>.json`, `{ "id", "customLens": "<lens id>" }`
// (plugins/lenses/docs/README.md). A photo with no custom lens gets no file. See photo-key.mjs for
// what it changes and running it again.
//
//   node scripts/migrations/lenses-photos.mjs
import { movePhotoKey } from "./photo-key.mjs";

const { photoFiles, keyFiles } = await movePhotoKey({
  folder: "lenses-photos",
  allFile: "LENSESPHOTOS.json",
  key: "customLens",
  valueOf: (photo) =>
    typeof photo.customLens === "string" && photo.customLens ? photo.customLens : null,
});
console.log(
  `Moved customLens out of ${photoFiles} photo files into ${keyFiles} custom lens files.`,
);
