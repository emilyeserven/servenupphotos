// Writes the files that list the plugins and the slots they add to, which no one writes by hand
// (.claude/skills/plugin-architecture/SKILL.md):
//
// - apps/be-pipeline/cmd/api/plugins_gen.go imports each plugin's Go part, so its init function
//   registers it.
// - apps/client-pipeline/src/utils/plugins.gen.ts has a loader for each plugin's client-pipeline
//   part (imported by its package name), which `<Slot>` calls only while the plugin is switched on.
//   It also lists the plugins with pages (a client-pipeline part with src/routes/), which
//   `__root.tsx` turns away while they're off.
// - apps/client-pipeline/package.json lists each of those parts as a workspace dependency, so the
//   package name resolves.
// - apps/client-pipeline/src/constants/slots.gen.ts is the `SlotId` type: every `<Slot id="…" />`
//   in the pipeline's pages, for plugins to name.
// - apps/portfolio/src/utils/plugins.gen.ts imports the portfolio part of each plugin switched on
//   in the pipeline (plugins/PLUGINS.json in the photo data; a plugin missing there is on), so a
//   plugin that's off never reaches the site's bundle, and lists the plugins with portfolio pages,
//   which the portfolio's `__root.tsx` turns away while they're off. `--switched-off` prints those
//   plugins' IDs, so the portfolio's production build leaves their pages out too.
// - apps/portfolio/package.json lists every portfolio part as a workspace dependency.
// - apps/portfolio/src/utils/slots.gen.ts is the portfolio's `SlotId` type, from every
//   `<Slot id="…" />` in its own files.
//
// plugins.gen.ts and slots.gen.ts are git-ignored and written again before anything reads them:
// `node scripts/plugins-gen.mjs --lists` runs from the pipeline's and the portfolio's
// vite.config.ts (dev, build, `pnpm shot`), their typecheck scripts, the pipeline's test script, the root typecheck, and `pnpm check`. The Go file
// and package.json are committed, since `go build` and `pnpm install` need them first: run
// `pnpm plugins:gen` after adding or removing a plugin part, and `pnpm check plugin-lists` fails
// until they match (docs/generated-files.md).
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(import.meta.dirname, "..");

/** Where the Go backend's plugin list is written, from the repository root. */
export const GO_PLUGINS_FILE = "apps/be-pipeline/cmd/api/plugins_gen.go";

/** Where the pipeline's plugin loaders are written. */
const CLIENT_PLUGINS_FILE = "apps/client-pipeline/src/utils/plugins.gen.ts";

/** The pipeline's package.json, whose dependencies list each plugin's client-pipeline part. */
const CLIENT_PACKAGE_FILE = "apps/client-pipeline/package.json";

/** Where the portfolio's plugin list is written. */
const PORTFOLIO_PLUGINS_FILE = "apps/portfolio/src/utils/plugins.gen.ts";

/** The portfolio's package.json, whose dependencies list each plugin's portfolio part. */
const PORTFOLIO_PACKAGE_FILE = "apps/portfolio/package.json";

/**
 * The plugin switches committed with the photo data, and the local copy `pnpm photos:local` makes
 * of them with the changes waiting for Commit, which wins when it's there.
 */
const SWITCHES_FILES = [
  "apps/portfolio/src/data/plugins/PLUGINS.local.json",
  "apps/portfolio/src/data/plugins/PLUGINS.json",
];

/** Where the pipeline's slot IDs are written. */
const SLOTS_FILE = "apps/client-pipeline/src/constants/slots.gen.ts";

/** Where the portfolio's slot IDs are written. */
const PORTFOLIO_SLOTS_FILE = "apps/portfolio/src/utils/slots.gen.ts";

/** The folder whose pages are scanned for the pipeline's slots. */
const CLIENT_SRC = "apps/client-pipeline/src";

/** The folder whose files are scanned for the portfolio's slots. */
const PORTFOLIO_SRC = "apps/portfolio/src";

/** A slot in a page, such as `<Slot id="sidebar.nav-end" />`. */
const SLOT = /<Slot\s+id="([a-z0-9.-]+)"/g;

/** The plugin folders under plugins/, sorted. */
async function pluginIds() {
  const dir = path.join(root, "plugins");
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .toSorted();
}

/** The module path of every plugin with a Go part, sorted by plugin. */
async function goPluginModules() {
  const files = (await pluginIds())
    .map((id) => path.join(root, "plugins", id, "be-pipeline/go.mod"))
    .filter((file) => existsSync(file));
  const mods = await Promise.all(
    files.map(async (file) => /^module\s+(\S+)/m.exec(await readFile(file, "utf8"))?.[1] ?? ""),
  );
  return mods.filter(Boolean);
}

/** Each plugin with a part for host (such as "client-pipeline"), as [plugin ID, the part's package name] pairs. */
async function partPlugins(host) {
  const files = (await pluginIds())
    .map((id) => [id, path.join(root, "plugins", id, host, "package.json")])
    .filter(([, file]) => existsSync(file));
  return Promise.all(
    files.map(async ([id, file]) => [id, JSON.parse(await readFile(file, "utf8")).name]),
  );
}

/**
 * The IDs of the plugins switched off, from the first of SWITCHES_FILES that's there: each entry
 * is `{ "id": "bio", "enabled": false }`. A plugin with no entry is on.
 */
async function switchedOff() {
  const file = SWITCHES_FILES.map((f) => path.join(root, f)).find((f) => existsSync(f));
  if (!file) return new Set();
  try {
    const entries = JSON.parse(await readFile(file, "utf8"));
    return new Set(
      (Array.isArray(entries) ? entries : [])
        .filter((e) => e && e.enabled === false)
        .map((e) => e.id),
    );
  } catch {
    return new Set();
  }
}

/** Every file under dir (from the repository root) ending in ext, from the root; none when dir is missing. */
export async function filesUnder(dir, ext) {
  if (!existsSync(path.join(root, dir))) return [];
  const entries = await readdir(path.join(root, dir), { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(ext) && !e.parentPath.includes("node_modules"))
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)));
}

/** Each match of pattern's first group in the files, as [file, match] pairs. */
export async function matchesIn(files, pattern) {
  const found = await Promise.all(
    files.map(async (file) => {
      const text = await readFile(path.join(root, file), "utf8");
      return [...text.matchAll(pattern)].map((m) => [file, m[1]]);
    }),
  );
  return found.flat();
}

/**
 * The folders scanned for a host's slots: the host's own, and for the pipeline each plugin's
 * client-pipeline part too, since a plugin's page can hold a slot another plugin fills (as the
 * Instagram page's tabs hold Post Directly to Instagram's).
 */
async function slotSources(src) {
  if (src !== CLIENT_SRC) return [src];
  const plugins = await pluginIds();
  return [src, ...plugins.map((id) => `plugins/${id}/client-pipeline/src`)];
}

/**
 * Every `<Slot id>` in a host's .tsx files (the pipeline's by default, with its plugins' pages, or
 * the portfolio's), as [file from the root, slot ID] pairs. Storybook stories are left out, since
 * they only show a slot.
 */
export async function slotUses(src = CLIENT_SRC) {
  const sources = await slotSources(src);
  const files = (await Promise.all(sources.map((dir) => filesUnder(dir, ".tsx")))).flat();
  return matchesIn(
    files.filter((file) => !file.endsWith(".stories.tsx")),
    SLOT,
  );
}

/** Every slot ID in a host's .tsx files, once each, sorted. */
async function slotIds(src) {
  const marked = (await slotUses(src)).map(([, id]) => id);
  return [...new Set([...marked, ...(await listedSlots(src))])].toSorted();
}

/**
 * The slot IDs a host's `utils/slot-props.ts` lists. A slot a plugin marks is listed there, so
 * another plugin that fills it, such as Face Pixelation filling Raw vs Edited's, still typechecks
 * when the marking plugin's folder is deleted.
 */
async function listedSlots(src) {
  const file = path.join(root, src, "utils/slot-props.ts");
  if (!existsSync(file)) return [];
  const text = await readFile(file, "utf8");
  return [...text.matchAll(/^ {2}"([\w-]+\.[\w-]+)": \{/gm)].map((m) => m[1]);
}

/** The text of plugins_gen.go for these plugin modules. */
function goSource(modules) {
  const head =
    "// Code generated by scripts/plugins-gen.mjs (`pnpm plugins:gen`). DO NOT EDIT.\n\n";
  if (modules.length === 0)
    return `${head}// No plugin has a be-pipeline part yet.\n\npackage main\n`;
  const imports = modules.map((m) => `\t_ "${m}"\n`).join("");
  return `${head}package main\n\n// Each import runs that plugin's init function, which calls plugin.Register.\nimport (\n${imports})\n`;
}

/** The IDs of the plugins whose part for host has pages (src/routes/), sorted. */
function pagePlugins(plugins, host = "client-pipeline") {
  return plugins
    .map(([id]) => id)
    .filter((id) => existsSync(path.join(root, "plugins", id, host, "src/routes")));
}

/**
 * The site paths each plugin's portfolio part claims besides `/<plugin ID>`, from the `claimedPaths`
 * of its package.json (such as Trips' `/albums/trips`), as [path, plugin ID] pairs sorted by path.
 */
async function claimedPaths(plugins) {
  const pairs = await Promise.all(plugins.map(([id]) => claimsOf(id)));
  return pairs.flat().toSorted(([a], [b]) => a.localeCompare(b));
}

/** The [path, plugin ID] pairs one plugin's portfolio part claims; none without a package.json. */
async function claimsOf(id) {
  const file = path.join(root, "plugins", id, "portfolio/package.json");
  if (!existsSync(file)) return [];
  const { claimedPaths = [] } = JSON.parse(await readFile(file, "utf8"));
  return claimedPaths.map((claimed) => [claimed, id]);
}

/**
 * The old addresses of each plugin's pipeline pages and where they are now, from the `movedPages` of
 * its client-pipeline package.json, as [old, new] pairs in plugin order and each plugin's own order.
 */
async function movedPages(plugins) {
  const pairs = await Promise.all(
    plugins.map(async ([id]) => {
      const file = path.join(root, "plugins", id, "client-pipeline/package.json");
      const { movedPages: moved = {} } = JSON.parse(await readFile(file, "utf8"));
      return Object.entries(moved);
    }),
  );
  return pairs.flat();
}

/** The text of plugins.gen.ts for these [plugin ID, package name] pairs and their moved pages. */
function clientSource(plugins, moved) {
  const lines = plugins.map(([id, name]) => `  "${id}": () => import("${name}"),\n`);
  const pages = pagePlugins(plugins).map((id) => `"${id}"`);
  return [
    "// Generated by scripts/plugins-gen.mjs (`pnpm plugins:gen`). Don't edit it by hand.\n",
    'import type { MovedPage } from "#utils/moved-pages";\n',
    'import type { PluginLoader } from "#utils/plugin-manifest";\n\n',
    "/** Loads each plugin's client-pipeline part by plugin ID; `<Slot>` calls one only while it's switched on. */\n",
    `export const pluginLoaders: Record<string, PluginLoader> = {${lines.length ? `\n${lines.join("")}` : ""}};\n\n`,
    "/** The plugins with pages, each under `/<plugin ID>/`, which `__root.tsx` turns away while it's off. */\n",
    `export const pluginPages: readonly string[] = [${pages.join(", ")}];\n\n`,
    "/** The old addresses of plugins' pages and where they are now, which `__root.tsx` sends them to. */\n",
    `export const movedPages: readonly MovedPage[] = [${moved.map(([from, to]) => `["${from}", "${to}"]`).join(", ")}];\n`,
  ].join("");
}

/**
 * The first part of the path of each of the portfolio's own pages (`""` for the homepage, `photos`
 * for `/photos/$id`), from its `src/routes/`, sorted.
 */
async function hostPages() {
  const names = await readdir(path.join(root, PORTFOLIO_SRC, "routes"));
  const firsts = names
    .filter((name) => !name.startsWith("__") && !name.startsWith("-"))
    .map((name) => name.split(".")[0])
    .map((first) => (first === "index" ? "" : first));
  return [...new Set(firsts)].toSorted();
}

/**
 * The text of the portfolio's plugins.gen.ts for these [plugin ID, package name] pairs, importing
 * only the plugins that aren't in off.
 */
function portfolioSource(plugins, off, claimed, host) {
  const on = plugins.filter(([id]) => !off.has(id));
  const imports = on.map(([, name], i) => `import plugin${i} from "${name}";\n`);
  const pages = pagePlugins(plugins, "portfolio").map((id) => `"${id}"`);
  return [
    "// Generated by scripts/plugins-gen.mjs (`pnpm plugins:gen`). Don't edit it by hand.\n",
    'import type { PortfolioPluginManifest } from "#utils/plugin-manifest";\n',
    ...imports,
    "\n/** The portfolio part of each plugin switched on in the pipeline, which this build includes. */\n",
    `export const portfolioPlugins: PortfolioPluginManifest[] = [${on.map((_, i) => `plugin${i}`).join(", ")}];\n\n`,
    "/** The plugins with portfolio pages, each under `/<plugin ID>`, which `__root.tsx` turns away while it's off. */\n",
    `export const pluginPages: readonly string[] = [${pages.join(", ")}];\n\n`,
    "/** The other site paths a plugin's pages are at, as [path, plugin ID], such as Trips' `/albums/trips`. */\n",
    `export const claimedPaths: readonly (readonly [string, string])[] = [${claimed.map(([p, id]) => `["${p}", "${id}"]`).join(", ")}];\n\n`,
    "/** The first part of the path of each of the portfolio's own pages; any other page is a plugin's. */\n",
    `export const hostPages: readonly string[] = [${host.map((first) => `"${first}"`).join(", ")}];\n`,
  ].join("");
}

/**
 * The package.json at file with these plugin parts as its only `-<host>` workspace dependencies.
 */
async function packageSource(file, host, plugins) {
  const pkg = JSON.parse(await readFile(path.join(root, file), "utf8"));
  const own = new RegExp(`^@servenup/.+-${host}$`);
  const kept = Object.entries(pkg.dependencies ?? {}).filter(([name]) => !own.test(name));
  const added = plugins.map(([, name]) => [name, "workspace:*"]);
  const sorted = [...kept, ...added].toSorted(([a], [b]) => a.localeCompare(b));
  return `${JSON.stringify({ ...pkg, dependencies: Object.fromEntries(sorted) }, null, 2)}\n`;
}

/** The text of a host's slots.gen.ts for these slot IDs, in the host called `host` ("pipeline"). */
function slotsSource(ids, host = "pipeline") {
  const union = ids.length ? ids.map((id) => `"${id}"`).join(" | ") : "never";
  return [
    "// Generated by scripts/plugins-gen.mjs (`pnpm plugins:gen`). Don't edit it by hand.\n\n",
    `/** Every slot in the ${host}'s pages (\`<Slot id>\`), which a plugin's manifest can add to. */\n`,
    `export type SlotId = ${union};\n`,
  ].join("");
}

/** The generated files that are git-ignored, written again before each use. */
export const IGNORED_FILES = [
  CLIENT_PLUGINS_FILE,
  SLOTS_FILE,
  PORTFOLIO_PLUGINS_FILE,
  PORTFOLIO_SLOTS_FILE,
];

/** Each generated file, from the repository root, with the text it should have. */
export async function generatedFiles() {
  const plugins = await partPlugins("client-pipeline");
  const portfolio = await partPlugins("portfolio");
  return [
    [GO_PLUGINS_FILE, goSource(await goPluginModules())],
    [CLIENT_PLUGINS_FILE, clientSource(plugins, await movedPages(plugins))],
    [CLIENT_PACKAGE_FILE, await packageSource(CLIENT_PACKAGE_FILE, "client-pipeline", plugins)],
    [SLOTS_FILE, slotsSource(await slotIds(CLIENT_SRC))],
    [
      PORTFOLIO_PLUGINS_FILE,
      portfolioSource(
        portfolio,
        await switchedOff(),
        await claimedPaths(portfolio),
        await hostPages(),
      ),
    ],
    [PORTFOLIO_PACKAGE_FILE, await packageSource(PORTFOLIO_PACKAGE_FILE, "portfolio", portfolio)],
    [PORTFOLIO_SLOTS_FILE, slotsSource(await slotIds(PORTFOLIO_SRC), "portfolio")],
  ];
}

// Writes the files when run, not when the check imports this module.
// With --lists, only the git-ignored files. With --switched-off, it writes nothing and prints the IDs
// of the plugins switched off as a JSON array, for the portfolio's build to leave them out.
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--switched-off")) {
  console.log(JSON.stringify([...(await switchedOff())].toSorted()));
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lists = process.argv.includes("--lists");
  for (const [file, text] of await generatedFiles()) {
    if (lists && !IGNORED_FILES.includes(file)) continue;
    if (
      lists &&
      existsSync(path.join(root, file)) &&
      (await readFile(path.join(root, file), "utf8")) === text
    )
      continue;
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), text);
    if (!lists) console.log(`Wrote ${file}.`);
  }
}
