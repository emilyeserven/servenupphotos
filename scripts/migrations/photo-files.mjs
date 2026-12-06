// Reading and cutting the photo data files, for the migrations in this folder.
import { readdir, readFile, writeFile } from "node:fs/promises";

/**
 * The JSON files in folder, other than its combined files (ALLPHOTOS.json and the like, or
 * allFile), sorted by name.
 */
export async function entryFiles(folder, allFile = "") {
  const names = await readdir(folder);
  const combined = (name) =>
    name.startsWith("ALL") || (allFile !== "" && name.startsWith(allFile.replace(/\.json$/, ".")));
  return names.filter((name) => name.endsWith(".json") && !combined(name)).toSorted();
}

export const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
export const writeJson = (file, value) => writeFile(file, `${JSON.stringify(value, null, 2)}\n`);

/** Where the value of the key at lines[at] ends: that line, or its closing bracket's line. */
function valueEnd(lines, at, indent) {
  if (!lines[at].trimEnd().endsWith("[")) return at;
  const close = `${" ".repeat(indent)}]`;
  let end = at;
  while (!lines[end].startsWith(close)) end++;
  return end;
}

/**
 * text, formatted JSON, without each `"<key>": …` key indented by indent spaces, and its value's
 * lines. The text is cut rather than parsed and written again, so everything else stays byte for
 * byte (JSON.stringify would write the colors' -0 as 0).
 */
export function withoutKey(text, key, indent) {
  const lines = text.split("\n");
  const start = `${" ".repeat(indent)}"${key}": `;
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith(start)) {
      out.push(lines[i]);
      continue;
    }
    i = valueEnd(lines, i, indent);
    // The last key had no comma, so the one before it loses its own.
    if (!lines[i].endsWith(",")) out.push(out.pop().replace(/,$/, ""));
  }
  return out.join("\n");
}
