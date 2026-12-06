// Moves each photo's places out of its photo file and into the Places plugin's own file for it,
// `places-photos/<photo id>.json`, `{ "id", "places": [...] }` (plugins/places/docs/a-photos-places.md).
// A photo with no places gets no file. See photo-key.mjs for what it changes and running it again.
//
//   node scripts/migrations/places-photos.mjs
import { movePhotoKey } from "./photo-key.mjs";

const { photoFiles, keyFiles } = await movePhotoKey({
  folder: "places-photos",
  allFile: "PLACESPHOTOS.json",
  key: "places",
  // The places a photo has, leaving out rows without a place's ID; none needs no file.
  valueOf: (photo) => {
    const places = (photo.places ?? []).filter((place) => place.id);
    return places.length > 0 ? places : null;
  },
});
console.log(`Moved places out of ${photoFiles} photo files into ${keyFiles} places files.`);
