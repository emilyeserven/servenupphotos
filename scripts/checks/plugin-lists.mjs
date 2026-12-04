// Checks what fallow can't see of the plugin layout (.claude/skills/plugin-architecture/SKILL.md):
// that the generated plugin and slot lists (scripts/plugins-gen.mjs) are up to date, that each
// `<Slot id>` is used once in its host, that no be-pipeline Go file but plugins_gen.go imports a plugin, and
// that no plugin's Go part imports another plugin. Exits 1 and lists each problem.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  GO_PLUGINS_FILE,
  filesUnder,
  generatedFiles,
  matchesIn,
  root,
  slotUses,
} from "../plugins-gen.mjs";

/** The part of a Go import path that names a plugin, such as `/plugins/instagram/`. */
const PLUGIN_IMPORT = /"[^"]*\/servenupphotos\/plugins\/([a-z0-9-]+)\/[^"]*"/g;

/** The problem with one Go file importing the plugin `id`, or "" when it may. */
function importProblem(file, id) {
  const own = /^plugins\/([^/]+)\//.exec(file)?.[1];
  if (id === own) return "";
  return own
    ? `${file} imports the ${id} plugin; plugins may not import each other (share code through apps/be-pipeline/plugin)`
    : `${file} imports the ${id} plugin; only ${GO_PLUGINS_FILE} may`;
}

/** Problems with Go files importing plugins they may not. */
async function importProblems() {
  const files = [
    ...(await filesUnder("apps/be-pipeline", ".go")),
    ...(await filesUnder("plugins", ".go")),
  ].filter((f) => f !== GO_PLUGINS_FILE);
  const imports = await matchesIn(files, PLUGIN_IMPORT);
  return imports.map(([file, id]) => importProblem(file, id)).filter(Boolean);
}

/** Problems with generated files that don't match what `pnpm plugins:gen` would write. */
async function staleProblems() {
  const found = await Promise.all(
    (await generatedFiles()).map(async ([file, want]) => {
      const full = path.join(root, file);
      const have = existsSync(full) ? await readFile(full, "utf8") : "";
      return have === want ? "" : `${file} is out of date; run \`pnpm plugins:gen\``;
    }),
  );
  return found.filter(Boolean);
}

/** Problems with a slot ID used in more than one place of one host; each host has its own slots. */
async function slotProblems() {
  const hosts = await Promise.all([slotUses(), slotUses("apps/portfolio/src")]);
  return hosts.flatMap(hostSlotProblems);
}

/** Problems with a slot ID used in more than one place of one host's uses. */
function hostSlotProblems(uses) {
  const byId = Map.groupBy(uses, ([, id]) => id);
  return [...byId]
    .filter(([, uses]) => uses.length > 1)
    .map(
      ([id, uses]) =>
        `The slot "${id}" is used ${uses.length} times (${uses.map(([f]) => f).join(", ")}); each slot ID is used once`,
    );
}

const found = [...(await staleProblems()), ...(await slotProblems()), ...(await importProblems())];
if (found.length > 0) {
  for (const line of found) console.error(line);
  process.exit(1);
}
console.log(
  "The plugin and slot lists are up to date, each slot is used once, and no Go file imports a plugin it may not.",
);
