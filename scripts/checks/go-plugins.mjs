// Checks the Go side of the plugin layout (.claude/skills/plugin-architecture/SKILL.md), which fallow
// can't see: that apps/be-pipeline/cmd/api/plugins_gen.go imports exactly the plugins with a Go part
// (`pnpm plugins:gen` rewrites it), that no other file in the be-pipeline imports a plugin, and that no
// plugin's Go part imports another plugin. Exits 1 and lists each problem.
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { GO_PLUGINS_FILE, goPluginModules, goPluginsSource, root } from "../plugins-gen.mjs";

/** The part of a Go module path that names a plugin, such as `/plugins/instagram/`. */
const PLUGIN_IMPORT = /"[^"]*\/servenupphotos\/plugins\/([a-z0-9-]+)\/[^"]*"/g;

/** Every .go file under dir, from the repository root. */
async function goFiles(dir) {
  if (!existsSync(path.join(root, dir))) return [];
  const entries = await readdir(path.join(root, dir), { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(".go"))
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)));
}

/** The plugin IDs a Go file imports. */
async function pluginImports(file) {
  const text = await readFile(path.join(root, file), "utf8");
  return [...text.matchAll(PLUGIN_IMPORT)].map((m) => m[1]);
}

/** Problems with Go files importing plugins they may not: the host outside plugins_gen.go, or another plugin. */
async function importProblems() {
  const host = (await goFiles("apps/be-pipeline")).filter((f) => f !== GO_PLUGINS_FILE);
  const plugins = await goFiles("plugins");
  const found = await Promise.all(
    [...host, ...plugins].map(async (file) => {
      const own = /^plugins\/([^/]+)\//.exec(file)?.[1];
      const banned = (await pluginImports(file)).filter((id) => id !== own);
      return banned.map((id) =>
        own
          ? `${file} imports the ${id} plugin; plugins may not import each other (share code through apps/be-pipeline/plugin)`
          : `${file} imports the ${id} plugin; only ${GO_PLUGINS_FILE} may`,
      );
    }),
  );
  return found.flat();
}

const want = goPluginsSource(await goPluginModules());
const have = existsSync(path.join(root, GO_PLUGINS_FILE))
  ? await readFile(path.join(root, GO_PLUGINS_FILE), "utf8")
  : "";
const found = [
  ...(have === want ? [] : [`${GO_PLUGINS_FILE} is out of date; run \`pnpm plugins:gen\``]),
  ...(await importProblems()),
];

if (found.length > 0) {
  for (const line of found) console.error(line);
  process.exit(1);
}
console.log(
  "The Go backend's plugin list is up to date and no Go file imports a plugin it may not.",
);
