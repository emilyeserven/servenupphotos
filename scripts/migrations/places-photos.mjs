// Moves each photo's places out of its photo file and into the Places plugin's own file for it,
// `places-photos/<photo id>.json`, `{ "id", "places": [...] }` (plugins/places/docs/a-photos-places.md).
// A photo with no places gets no file. The `places` key leaves every photo file and ALLPHOTOS.json,
// places-photos/PLACESPHOTOS.json is rebuilt from the files, and every changed file is formatted.
//
//   node scripts/migrations/places-photos.mjs
//
// It can be run again: a photo file without the key is left as it is, and a photo file that still
// has it writes its places file again. So after a merge that brings photo files back with
// `places`, take the other side's files and run it again.
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { entryFiles, readJson, withoutKey, writeJson } from "./photo-files.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const data = path.join(root, "apps/portfolio/src/data");
const folder = path.join(data, "places-photos");
const allFile = "PLACESPHOTOS.json";

/** The places a photo has, leaving out rows without a place's ID. */
const placesOf = (photo) => (photo.places ?? []).filter((place) => place.id);

/**
 * Takes `places` out of the photo file, writing its places file when it has any; returns the files
 * it changed.
 */
async function movePhoto(file) {
  const photo = await readJson(file);
  if (!("places" in photo)) return [];
  const places = placesOf(photo);
  const changed = [file];
  if (places.length > 0) {
    if (!Number.isInteger(photo.id)) throw new Error(`${file} has places but no ID.`);
    const placesFile = path.join(folder, `${photo.id}.json`);
    await writeJson(placesFile, { id: photo.id, places });
    changed.push(placesFile);
  }
  await writeFile(file, withoutKey(await readFile(file, "utf8"), "places", 2));
  return changed;
}

/** ALLPHOTOS.json without `places` in each entry, when any has it. */
async function stripAllPhotos() {
  const file = path.join(data, "photos/ALLPHOTOS.json");
  const text = await readFile(file, "utf8");
  const stripped = withoutKey(text, "places", 4);
  if (stripped === text) return [];
  await writeFile(file, stripped);
  return [file];
}

/** places-photos/PLACESPHOTOS.json, rebuilt from the places files, in order of file name, as Commit combines them. */
async function combine() {
  const entries = [];
  for (const name of await entryFiles(folder, allFile)) {
    entries.push(await readJson(path.join(folder, name)));
  }
  const file = path.join(folder, allFile);
  await writeJson(file, entries);
  return file;
}

await mkdir(folder, { recursive: true });
const photosFolder = path.join(data, "photos");
const changed = [];
for (const name of await entryFiles(photosFolder)) {
  changed.push(...(await movePhoto(path.join(photosFolder, name))));
}
const photoFiles = changed.filter((file) => file.startsWith(photosFolder)).length;
changed.push(...(await stripAllPhotos()), await combine());
execFileSync("pnpm", ["exec", "oxfmt", ...changed], { cwd: root, stdio: "inherit" });
console.log(
  `Moved places out of ${photoFiles} photo files into ${changed.filter((f) => f.startsWith(folder)).length - 1} places files.`,
);
