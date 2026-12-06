// Checks that every page in a plugin's portfolio part is at a path the plugin owns: under
// `/<plugin ID>`, or under one of the `claimedPaths` in its package.json (such as Trips'
// `/albums/trips`), which `pnpm plugins:gen` lists so the portfolio turns those pages away while the
// plugin is off (docs/plugin-architecture.md#the-portfolio). Exits 1 and lists each page that isn't.
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** A route file's site path from its place under src/routes/: folders and `.`s are `/`s, `index` and `-` folders drop out. */
function routePath(file) {
  const parts = file
    .replace(/\.tsx?$/, "")
    .split(/[/.]/)
    .filter((part) => part !== "index" && part !== "route");
  return `/${parts.join("/")}`;
}

/** Whether pathname is prefix or under it. */
function isUnder(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** The pages in one plugin's portfolio part that aren't at a path it owns. */
async function strayPages(id) {
  const part = path.join(root, "plugins", id, "portfolio");
  const routes = path.join(part, "src/routes");
  if (!existsSync(routes)) return [];
  const { claimedPaths = [] } = JSON.parse(await readFile(path.join(part, "package.json"), "utf8"));
  const owned = [`/${id}`, ...claimedPaths];
  const files = (await readdir(routes, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name))
    .map((e) => path.relative(routes, path.join(e.parentPath, e.name)))
    .filter((file) => !file.split(path.sep).some((dir) => dir.startsWith("-")));
  return files
    .filter((file) => !owned.some((prefix) => isUnder(routePath(file), prefix)))
    .map((file) => `plugins/${id}/portfolio/src/routes/${file}`);
}

const ids = (await readdir(path.join(root, "plugins"), { withFileTypes: true }))
  .filter((e) => e.isDirectory())
  .map((e) => e.name);
const stray = (await Promise.all(ids.map(strayPages))).flat();

if (stray.length > 0) {
  for (const file of stray)
    console.error(`${file}: not under /<plugin ID> or a path in its package.json's claimedPaths`);
  process.exit(1);
}
console.log("Every plugin's portfolio pages are at paths it owns.");
