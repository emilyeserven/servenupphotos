// Writes the generated reference docs in docs/reference/: one file per module in
// scripts/reference/, each a list read straight from the code, such as every slot or every field of
// a plugin's manifest (docs/reference-docs.md). They're git-ignored, so two pull requests that each
// add a slot never conflict over a list, and written again before anything reads them:
// `pnpm docs:gen`, the start of `pnpm check` and a cloud session's start hook. A new list is a new
// file in scripts/reference/ whose default export is `{ title, summary, body }`; nothing else
// names the lists.
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { root } from "./plugins-gen.mjs";

/** The folder the reference docs are written to, from the repository root. */
export const REFERENCE_DIR = "docs/reference";

/** The modules that build each reference doc, by the doc's file name. */
async function builders() {
  const dir = path.join(root, "scripts/reference");
  const names = (await readdir(dir)).filter((name) => name.endsWith(".mjs")).toSorted();
  return Promise.all(
    names.map(async (name) => {
      const { default: builder } = await import(pathToFileURL(path.join(dir, name)).href);
      return [name.replace(/\.mjs$/, ".md"), builder];
    }),
  );
}

/** The text of one reference doc: its title, its summary sentence, a note that it's generated, then its body. */
async function docText({ title, summary, body }) {
  const note =
    "> Generated from the code by `pnpm docs:gen` (`scripts/docs-gen.mjs`) and git-ignored: don't edit it, change the code or the comment it's read from ([Reference docs](../reference-docs.md)).";
  return `# ${title}\n\n${summary}\n\n${note}\n\n${(await body()).trim()}\n`;
}

/** Writes every reference doc that changed. */
export async function writeReferenceDocs() {
  await mkdir(path.join(root, REFERENCE_DIR), { recursive: true });
  for (const [file, builder] of await builders()) {
    const target = path.join(root, REFERENCE_DIR, file);
    const text = await docText(builder);
    if (existsSync(target) && (await readFile(target, "utf8")) === text) continue;
    await writeFile(target, text);
  }
}

if (process.argv[1] === import.meta.filename) await writeReferenceDocs();
