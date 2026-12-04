// Checks that no Go code is copied between the backend and a plugin, or between two plugins, as the
// plugins' tests once each had their own copy of the same plugin.Data fake. golangci-lint's dupl
// can't see these: it lints each Go module alone, and plugins/*/be-pipeline are modules of their
// own. This runs the same tool, dupl (https://github.com/mibk/dupl), once over every module,
// and fails on a clone group whose copies are in more than one module and that isn't in the
// committed baseline, scripts/go-dupes-baseline.json (docs/go-duplicate-check.md). Copies within
// one module are left to golangci-lint's dupl. `node scripts/checks/go-dupes.mjs --update` writes
// the baseline. Skipped when Go isn't installed, unless REQUIRE_GO is set, as CI's Go job sets it.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** The dupl release the check runs, fetched and cached by `go run`. */
const DUPL = "github.com/mibk/dupl@v1.1.0";

/** The smallest clone dupl reports, in tokens: about four lines, so a copied test fake shows. */
const THRESHOLD = 40;

/** The committed clone groups that already span modules, each as its files joined by " + ". */
const BASELINE = "scripts/go-dupes-baseline.json";

/** Every Go module's folder from the root: the backend, then each plugin's Go part. */
async function modules() {
  const plugins = await readdir(path.join(root, "plugins"));
  const parts = plugins
    .map((id) => `plugins/${id}/be-pipeline`)
    .filter((dir) => existsSync(path.join(root, dir, "go.mod")));
  return ["apps/be-pipeline", ...parts.toSorted()];
}

/** The module a file is in: "host" for the backend, or the plugin's ID. */
function moduleOf(file) {
  return /^plugins\/([^/]+)\//.exec(file)?.[1] ?? "host";
}

/** dupl's report on dirs, or null when Go can't run it. */
function duplReport(dirs) {
  const run = spawnSync("go", ["run", DUPL, "-t", String(THRESHOLD), ...dirs], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return run.error || run.status !== 0 ? null : run.stdout;
}

/** The clone groups in dupl's report, each as the files its copies are in. */
function cloneGroups(report) {
  return report
    .split(/^found \d+ clones:$/m)
    .slice(1)
    .map((group) => [...group.matchAll(/^ {2}(\S+?):\d/gm)].map((m) => m[1]));
}

/** A group's baseline key: its files, once each, sorted, joined by " + ". */
function keyOf(files) {
  return [...new Set(files)].toSorted().join(" + ");
}

const report = duplReport(await modules());
if (report === null) {
  if (process.env.REQUIRE_GO) {
    console.error(`Couldn't run ${DUPL} with Go.`);
    process.exit(1);
  }
  console.log("Go isn't installed here; skipping the Go duplicate check.");
  process.exit(0);
}
const crossing = [
  ...new Set(
    cloneGroups(report)
      .filter((files) => new Set(files.map(moduleOf)).size > 1)
      .map(keyOf),
  ),
].toSorted();

if (process.argv.includes("--update")) {
  await writeFile(path.join(root, BASELINE), `${JSON.stringify(crossing, null, 2)}\n`);
  console.log(`Wrote ${crossing.length} clone groups to ${BASELINE}.`);
  process.exit(0);
}

const baseline = new Set(JSON.parse(await readFile(path.join(root, BASELINE), "utf8")));
const found = crossing.filter((key) => !baseline.has(key));
const gone = [...baseline].filter((key) => !crossing.includes(key));
for (const key of gone) console.log(`No longer copied, so it can leave ${BASELINE}: ${key}`);
if (found.length > 0) {
  for (const key of found) console.error(`Go code copied between modules: ${key}`);
  console.error(
    "Share it instead: a test stand-in in apps/be-pipeline/plugin/plugintest, other code in apps/be-pipeline/plugin (docs/go-duplicate-check.md).",
  );
  process.exit(1);
}
console.log(`No Go code is newly copied between modules (${crossing.length} in the baseline).`);
