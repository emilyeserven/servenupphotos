// Checks that every doc in docs/ (and a folder of it such as docs/trip-lines/) and in each plugin's
// plugins/<id>/docs/ says what it is about at its top: a `# Title` on the first line, a blank line,
// then a sentence that says what the feature is (`.claude/rules/docs.md`). The docs folders are their
// own index, so a new doc edits no shared list. Exits 1 and lists each problem.
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** What a summary line can't start with: a heading, table, list, quote or code block isn't a sentence. */
const NOT_A_SENTENCE = /^(#|\||[-*] |>|```|$)/;

/** What is wrong with the top of the doc, or nothing when it starts with a title and a summary. */
function problems(name, text) {
  const [title = "", gap = "", summary = ""] = text.split("\n");
  if (!title.startsWith("# ")) return [`${name} doesn't start with a "# Title" line`];
  if (gap.trim() !== "" || NOT_A_SENTENCE.test(summary))
    return [`${name} has no sentence saying what the feature is under its title`];
  return [];
}

/** The docs folders: docs/ and each plugin's docs/, as paths from the repo root. */
async function docsFolders() {
  const plugins = await readdir(path.join(root, "plugins"), { withFileTypes: true });
  const own = plugins
    .filter((e) => e.isDirectory() && existsSync(path.join(root, "plugins", e.name, "docs")))
    .map((e) => `plugins/${e.name}/docs`);
  return ["docs", ...own];
}

/** Every markdown file under the folder, as paths from the repo root. */
async function markdownIn(folder) {
  const entries = await readdir(path.join(root, folder), { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)));
}

const names = (await Promise.all((await docsFolders()).map(markdownIn))).flat();
const found = (
  await Promise.all(
    names.map(async (name) => problems(name, await readFile(path.join(root, name), "utf8"))),
  )
).flat();

if (found.length > 0) {
  for (const line of found) console.error(line);
  console.error(
    "Start each doc with its title, a blank line, then one sentence on what it covers.",
  );
  process.exit(1);
}
console.log(`Every doc starts with a title and a summary (${names.length} docs).`);
