// `pnpm check:without-plugins [<id>…]`: deletes each plugin's folder in turn (every plugin when none
// is named), then regenerates the plugin lists, builds both Vite apps (which writes their route
// trees), typechecks every package and vets the Go backend, and puts the folder back. It shows that
// deleting any one plugin's folder leaves the rest building (docs/plugin-removal.md). It moves
// folders and rewrites generated files, so it refuses to run on a working tree with changes.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The steps run with each plugin gone, as [name, command, args, folder]. */
const STEPS = [
  ["plugins:gen", "node", ["scripts/plugins-gen.mjs"], "."],
  ["portfolio build", "npx", ["vite", "build", "--logLevel", "error"], "apps/portfolio"],
  ["pipeline build", "npx", ["vite", "build", "--logLevel", "error"], "apps/client-pipeline"],
  ["typecheck", "pnpm", ["-r", "--no-bail", "typecheck"], "."],
  ["go vet", "go", ["vet", "./..."], "apps/be-pipeline"],
];

/** Runs one step, answering its output when it fails, or undefined when it passes. */
function run([, command, args, dir]) {
  const result = spawnSync(command, args, { cwd: path.join(root, dir), encoding: "utf8" });
  return result.status === 0 ? undefined : `${result.stdout}\n${result.stderr}`.trim();
}

/** Whether the working tree has changes, which putting the plugin back would throw away. */
function dirty() {
  return execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
}

/** Deletes one plugin's folder (moving it to held) and its go.work line, runs the steps, and puts both back. */
async function without(id, held) {
  const folder = path.join(root, "plugins", id);
  const workFile = path.join(root, "go.work");
  const work = await readFile(workFile, "utf8");
  await rename(folder, path.join(held, id));
  await writeFile(workFile, work.replace(`\t./plugins/${id}/be-pipeline\n`, ""));
  const failures = [];
  try {
    for (const step of STEPS) {
      const output = run(step);
      if (output) failures.push(`${step[0]}:\n${output}`);
    }
  } finally {
    await rename(path.join(held, id), folder);
    execFileSync("git", ["checkout", "--", "."], { cwd: root });
    run(STEPS[0]);
  }
  return failures;
}

if (dirty()) {
  console.error("Commit or stash your changes first: this puts every file back with git checkout.");
  process.exit(1);
}
const named = process.argv.slice(2);
const all = (await readdir(path.join(root, "plugins"), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const ids = named.length ? named : all;
const unknown = ids.filter((id) => !existsSync(path.join(root, "plugins", id)));
if (unknown.length) {
  console.error(`No such plugin: ${unknown.join(", ")}`);
  process.exit(1);
}
const held = await mkdtemp(path.join(tmpdir(), "without-plugins-"));
let failed = 0;
for (const id of ids) {
  const failures = await without(id, held);
  if (failures.length === 0) {
    console.log(`✓ without ${id}`);
  } else {
    failed += 1;
    console.log(`✗ without ${id}\n${failures.join("\n\n")}\n`);
  }
}
console.log(
  `${ids.length - failed} of ${ids.length} plugins can be deleted with the rest still building.`,
);
process.exit(failed ? 1 : 0);
