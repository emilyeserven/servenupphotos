// Moves one key of each photo out of its photo file and into a plugin's own file for it,
// `<folder>/<photo id>.json`, `{ "id", "<key>": ... }` (plugin.DataKind.PhotoKey in
// apps/be-pipeline/plugin/data.go), as places-photos.mjs and lenses-photos.mjs do. A photo whose
// value is empty gets no file. The key leaves every photo file and ALLPHOTOS.json, the kind's
// combined file is rebuilt from the files, and every changed file is formatted.
//
// `from` names the photo file's keys to take out when the value is built from keys with other
// names, as site-spotlight.mjs builds a photo's `spotlight` from its three older focus keys.
//
// It can be run again: a photo file without the key is left as it is, and a photo file that still
// has it writes its file again. So after a merge that brings photo files back with the key, take
// the other side's files and run the migration again.
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { entryFiles, readJson, withoutKey, writeJson } from "./photo-files.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const data = path.join(root, "apps/portfolio/src/data");

/**
 * Moves `key` out of every photo file into `<folder>/<photo id>.json`, combined into `allFile`.
 * `valueOf` is the photo's value to keep, or null when it needs no file. `from` is the photo file's
 * keys to take out, `key` alone unless given. Returns how many photo files and key files it wrote.
 */
export async function movePhotoKey({ folder: folderName, allFile, key, from = [key], valueOf }) {
  const folder = path.join(data, folderName);
  await mkdir(folder, { recursive: true });
  const photosFolder = path.join(data, "photos");
  const changed = [];
  for (const name of await entryFiles(photosFolder)) {
    changed.push(...(await movePhoto(path.join(photosFolder, name), folder, key, from, valueOf)));
  }
  const photoFiles = changed.filter((file) => file.startsWith(photosFolder)).length;
  const keyFiles = changed.length - photoFiles;
  changed.push(...(await stripAllPhotos(from)), await combine(folder, allFile));
  execFileSync("pnpm", ["exec", "oxfmt", ...changed], { cwd: root, stdio: "inherit" });
  return { photoFiles, keyFiles };
}

/** Takes the from keys out of the photo file, writing its file in folder when it has a value; returns the files it changed. */
async function movePhoto(file, folder, key, from, valueOf) {
  const photo = await readJson(file);
  if (!from.some((name) => name in photo)) return [];
  const value = valueOf(photo);
  const changed = [file];
  if (value !== null) {
    if (!Number.isInteger(photo.id)) throw new Error(`${file} has ${from.join(", ")} but no ID.`);
    const keyFile = path.join(folder, `${photo.id}.json`);
    await writeJson(keyFile, { id: photo.id, [key]: value });
    changed.push(keyFile);
  }
  const text = await readFile(file, "utf8");
  await writeFile(
    file,
    from.reduce((cut, name) => withoutKey(cut, name, 2), text),
  );
  return changed;
}

/** ALLPHOTOS.json without the keys in each entry, when any has one. */
async function stripAllPhotos(keys) {
  const file = path.join(data, "photos/ALLPHOTOS.json");
  const text = await readFile(file, "utf8");
  const stripped = keys.reduce((cut, key) => withoutKey(cut, key, 4), text);
  if (stripped === text) return [];
  await writeFile(file, stripped);
  return [file];
}

/** The kind's combined file, rebuilt from its files, in order of file name, as Commit combines them. */
async function combine(folder, allFile) {
  const entries = [];
  for (const name of await entryFiles(folder, allFile)) {
    entries.push(await readJson(path.join(folder, name)));
  }
  const file = path.join(folder, allFile);
  await writeJson(file, entries);
  return file;
}
