// Moves each album's covers and layout out of its album file and into the Album Layouts plugin's
// own file (plugins/album-layouts/docs/README.md#its-files): each `albums/<id>.json` with a
// `covers` or `layout` key loses both, and `album-layouts/<id>.json` gets `{ id, covers, layout }`.
// ALLALBUMS.json and ALBUMLAYOUTS.json are rebuilt from their files, and every changed file is
// formatted.
//
//   node scripts/migrations/album-layouts-own-files.mjs
//
// It can be run again: an album file without the keys is left as it is, and an album whose keys
// are moved replaces the layout file it had.
import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { entryFiles, readJson, writeJson } from "./photo-files.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const data = path.join(root, "apps/portfolio/src/data");
const albumsFolder = path.join(data, "albums");
const layoutsFolder = path.join(data, "album-layouts");

/** Every file in folder but its combined one, read, with its path. */
async function readAll(folder, allFile) {
  const names = await entryFiles(folder, allFile).catch(() => []);
  return Promise.all(
    names.map(async (name) => ({
      file: path.join(folder, name),
      entry: await readJson(path.join(folder, name)),
    })),
  );
}

/** Takes the covers and layout out of one album file into its layout file; false without them. */
async function moveAlbum({ file, entry }, changed) {
  if (!("covers" in entry) && !("layout" in entry)) return false;
  const { covers = [], layout = [], ...album } = entry;
  await writeJson(file, album);
  const layoutFile = path.join(layoutsFolder, `${album.id}.json`);
  await writeJson(layoutFile, { id: album.id, covers, layout });
  changed.push(file, layoutFile);
  return true;
}

await mkdir(layoutsFolder, { recursive: true });
const changed = [];
let moved = 0;
for (const album of await readAll(albumsFolder, "ALLALBUMS.json")) {
  if (await moveAlbum(album, changed)) moved += 1;
}
for (const [folder, allFile] of [
  [albumsFolder, "ALLALBUMS.json"],
  [layoutsFolder, "ALBUMLAYOUTS.json"],
]) {
  const all = path.join(folder, allFile);
  await writeJson(
    all,
    (await readAll(folder, allFile)).map(({ entry }) => entry),
  );
  changed.push(all);
}
execFileSync("pnpm", ["exec", "oxfmt", ...changed], { cwd: root, stdio: "inherit" });
console.log(`Moved the covers and layout of ${moved} albums into album-layouts/.`);
