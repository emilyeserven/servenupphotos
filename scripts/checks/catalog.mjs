// Checks that every workspace package takes its npm dependencies from the pnpm catalog in
// pnpm-workspace.yaml (`"react": "catalog:"`) and its workspace packages as `workspace:*`, so each
// package is on one version across the repo (https://pnpm.io/catalogs). Exits 1 and lists each
// dependency that names a version of its own.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** The dependency lists a package.json can have. */
const LISTS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];

/** The folders under `parent` (from the root) that have a package.json. */
function packagesIn(parent) {
  const dir = path.join(root, parent);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(path.join(dir, e.name, "package.json")))
    .map((e) => path.join(parent, e.name));
}

const plugins = readdirSync(path.join(root, "plugins"), { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .flatMap((e) => packagesIn(path.join("plugins", e.name)));
const packages = [".", ...packagesIn("apps"), "shared", "apps/portfolio/src/data", ...plugins];

const found = packages.flatMap((dir) => {
  const pkg = JSON.parse(readFileSync(path.join(root, dir, "package.json"), "utf8"));
  return LISTS.flatMap((list) =>
    Object.entries(pkg[list] ?? {})
      .filter(([, version]) => !/^(catalog:|workspace:)/.test(version))
      .map(([name, version]) => `${path.join(dir, "package.json")}: ${name} is "${version}"`),
  );
});

if (found.length > 0) {
  for (const line of found) console.error(line);
  console.error('Add the version to the catalog in pnpm-workspace.yaml and use "catalog:".');
  process.exit(1);
}
console.log(`Every dependency comes from the pnpm catalog (${packages.length} packages).`);
