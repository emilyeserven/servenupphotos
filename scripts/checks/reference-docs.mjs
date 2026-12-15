// Checks the generated reference docs in docs/reference/ (docs/reference-docs.md): that none is
// committed, since they're written fresh before each use and a committed copy would conflict and go
// stale, and that every entry has a description, so a new slot, manifest field, Go plugin field or
// photo field comes with the comment the reference shows. Writes them first, as `pnpm docs:gen` does.
// Exits 1 and lists each problem.
import { execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { REFERENCE_DIR, writeReferenceDocs } from "../docs-gen.mjs";

const root = path.resolve(import.meta.dirname, "../..");

/** What an entry without a comment says in a reference doc. */
const MISSING = /^- (.+?): \*No description[^*]*\*/gm;

await writeReferenceDocs();
const problems = [];

const tracked = execFileSync("git", ["ls-files", REFERENCE_DIR], {
  cwd: root,
  encoding: "utf8",
}).trim();
for (const file of tracked.split("\n").filter(Boolean))
  problems.push(
    `${file} is committed; it's generated and git-ignored, so remove it with \`git rm --cached\`.`,
  );

for (const name of (await readdir(path.join(root, REFERENCE_DIR))).toSorted()) {
  const text = await readFile(path.join(root, REFERENCE_DIR, name), "utf8");
  for (const [, entry] of text.matchAll(MISSING))
    problems.push(
      `${REFERENCE_DIR}/${name}: ${entry} has no description; add a doc comment where it's defined.`,
    );
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
