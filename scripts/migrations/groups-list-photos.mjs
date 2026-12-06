// Moves which photos are in each group of a kind out of the photo files and into the kind's own
// files: each `<kind>/<id>.json` gets `"photos": [ids]`, and the `<kind>` key leaves every photo
// file and ALLPHOTOS.json (plugins/genres/docs/README.md#on-a-photo). The combined file of the kind
// (such as genres/ALLGENRES.json) is rebuilt from its files, and every changed file is formatted.
//
//   node scripts/migrations/groups-list-photos.mjs --kind genres
//
// It can be run again: a photo file without the key is left as it is, and a group file's photos are
// the ones it lists already plus the ones the photo files still name. So after a merge that brings
// photo files back with the key, take the other side's files and run it again.
import { execFileSync } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const data = path.join(root, "apps/portfolio/src/data");
const kindArg = process.argv.indexOf("--kind");
const kind = kindArg === -1 ? "genres" : process.argv[kindArg + 1];
const allFile = `ALL${kind.toUpperCase()}.json`;

/** The JSON files in folder, other than its combined files, sorted by name. */
async function entryFiles(folder) {
  const names = await readdir(folder);
  return names.filter((name) => name.endsWith(".json") && !name.startsWith("ALL")).toSorted();
}

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const writeJson = (file, value) => writeFile(file, `${JSON.stringify(value, null, 2)}\n`);

/** Where the value of the key at lines[at] ends: that line, or its closing bracket's line. */
function valueEnd(lines, at, indent) {
  if (!lines[at].trimEnd().endsWith("[")) return at;
  const close = `${" ".repeat(indent)}]`;
  let end = at;
  while (!lines[end].startsWith(close)) end++;
  return end;
}

/**
 * text, formatted JSON, without each `"<kind>": …` key indented by indent spaces, and its value's
 * lines. The text is cut rather than parsed and written again, so everything else stays byte for
 * byte (JSON.stringify would write the colors' -0 as 0).
 */
function withoutKey(text, indent) {
  const lines = text.split("\n");
  const start = `${" ".repeat(indent)}"${kind}": `;
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith(start)) {
      out.push(lines[i]);
      continue;
    }
    i = valueEnd(lines, i, indent);
    // The last key had no comma, so the one before it loses its own.
    if (!lines[i].endsWith(",")) out.push(out.pop().replace(/,$/, ""));
  }
  return out.join("\n");
}

/** Adds the photo's ID to byGroup under each of its groups of the kind. */
function addPhoto(byGroup, photo) {
  for (const id of photo[kind] ?? []) byGroup.set(id, [...(byGroup.get(id) ?? []), photo.id]);
}

/** Takes the kind's key out of the photo file, adding its photo to byGroup; false without one. */
async function movePhoto(file, byGroup) {
  const photo = await readJson(file);
  if (!(kind in photo)) return false;
  if (!Number.isInteger(photo.id)) throw new Error(`${file} lists ${kind} but has no ID.`);
  addPhoto(byGroup, photo);
  await writeFile(file, withoutKey(await readFile(file, "utf8"), 2));
  return true;
}

/** photo IDs by group ID, from the photo files that still list the kind, and the files they're in. */
async function photosByGroup() {
  const byGroup = new Map();
  const changed = [];
  const folder = path.join(data, "photos");
  for (const name of await entryFiles(folder)) {
    const file = path.join(folder, name);
    if (await movePhoto(file, byGroup)) changed.push(file);
  }
  return { byGroup, changed };
}

/** The group with the photos byGroup gives it added to its own, in order of ID. */
function withPhotos(group, byGroup) {
  const photos = new Set([...(group.photos ?? []), ...(byGroup.get(group.id) ?? [])]);
  byGroup.delete(group.id);
  return { ...group, photos: [...photos].toSorted((a, b) => a - b) };
}

/** Writes each group file with its photos added, and returns the files and the IDs nobody has. */
async function addToGroups(byGroup) {
  const folder = path.join(data, kind);
  const changed = [];
  const entries = [];
  for (const name of await entryFiles(folder)) {
    const file = path.join(folder, name);
    const group = await readJson(file);
    const next = withPhotos(group, byGroup);
    entries.push(next);
    if (JSON.stringify(next) === JSON.stringify(group)) continue;
    await writeJson(file, next);
    changed.push(file);
  }
  return { changed, entries, unknown: [...byGroup.keys()] };
}

/** ALLPHOTOS.json without the kind's key in each entry, when any has it. */
async function stripAllPhotos() {
  const file = path.join(data, "photos/ALLPHOTOS.json");
  const text = await readFile(file, "utf8");
  const stripped = withoutKey(text, 4);
  if (stripped === text) return [];
  await writeFile(file, stripped);
  return [file];
}

const photos = await photosByGroup();
const groups = await addToGroups(photos.byGroup);
const all = path.join(data, kind, allFile);
await writeJson(all, groups.entries);
const changed = [...photos.changed, ...groups.changed, ...(await stripAllPhotos()), all];
execFileSync("pnpm", ["exec", "oxfmt", ...changed], { cwd: root, stdio: "inherit" });
console.log(
  `Moved ${kind} out of ${photos.changed.length} photo files into ${groups.changed.length} ${kind} files.`,
);
if (groups.unknown.length > 0) {
  console.warn(`Photos named ${kind} with no file, left out: ${groups.unknown.join(", ")}`);
}
