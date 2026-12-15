// Moves each photo's spotlight focus points out of its photo file and into the Site Spotlight
// plugin's own file for it, `site-spotlight/<photo id>.json`, `{ "id", "spotlight": { "focus",
// "placement", "zones" } }` (plugins/site-spotlight/docs/README.md#its-files): `zones` is what was
// the photo's `spotlightZoneFocus`, and `focus` and `placement` its older `spotlightFocus` and
// `spotlightPlacement`. A photo with none of them set gets no file. See photo-key.mjs for what it
// changes and running it again.
//
//   node scripts/migrations/site-spotlight.mjs
import { movePhotoKey } from "./photo-key.mjs";

/** A saved point, `{ x, y }`, or null when the value isn't one. */
function point(value) {
  return value && typeof value.x === "number" && typeof value.y === "number" ? value : null;
}

/** The photo's focus points by zone, or none when it has no object of them. */
function zones(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

/** The photo's `spotlight`, or null when it has no focus point, placement or zone of its own. */
function spotlightOf(photo) {
  const spotlight = {
    focus: point(photo.spotlightFocus),
    placement: point(photo.spotlightPlacement),
    zones: zones(photo.spotlightZoneFocus),
  };
  const empty =
    spotlight.focus === null &&
    spotlight.placement === null &&
    Object.keys(spotlight.zones).length === 0;
  return empty ? null : spotlight;
}

const { photoFiles, keyFiles } = await movePhotoKey({
  folder: "site-spotlight",
  allFile: "SITESPOTLIGHT.json",
  key: "spotlight",
  from: ["spotlightFocus", "spotlightPlacement", "spotlightZoneFocus"],
  valueOf: spotlightOf,
});
console.log(
  `Moved the spotlight focus points out of ${photoFiles} photo files into ${keyFiles} Site Spotlight files.`,
);
