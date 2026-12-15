// Reads what the generated reference docs list straight from the code: Go structs with their doc
// comments, TypeScript interfaces with their JSDoc, each plugin's registration and manifest. Used
// by the files in scripts/reference/, which `pnpm docs:gen` (scripts/docs-gen.mjs) turns into
// docs/reference/ (docs/reference-docs.md).
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { root } from "./plugins-gen.mjs";

/** The text of a file, from the repository root. */
export function read(file) {
  return readFile(path.join(root, file), "utf8");
}

/** Whether a file or folder exists, from the repository root. */
export function exists(file) {
  return existsSync(path.join(root, file));
}

/** The plugin folders under plugins/, sorted. */
export async function pluginIds() {
  const entries = await readdir(path.join(root, "plugins"), { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .toSorted();
}

/** A comment's lines joined into one paragraph, with a Go `// ` or a JSDoc ` * ` taken off each line. */
function oneParagraph(lines) {
  return lines
    .map((line) => line.trim())
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The fields of a struct: lines that start with one tab, after the opening line. */
function structLines(text, name) {
  const start = text.indexOf(`\ntype ${name} struct {\n`);
  if (start === -1) throw new Error(`No struct ${name}`);
  const body = text.slice(text.indexOf("{\n", start) + 2);
  return body.slice(0, body.indexOf("\n}\n")).split("\n");
}

/** Whether a struct line starts a new chunk: a blank line, or a comment after the chunk's fields. */
function startsChunk(line, chunk) {
  return line.trim() === "" || (line.startsWith("\t//") && chunk.fields.length > 0);
}

/**
 * A struct's lines in chunks: a comment and the field lines right under it, up to the next comment
 * or blank line. Lines of a nested struct type are left out.
 */
function chunksOf(lines) {
  const chunks = [{ comment: [], fields: [] }];
  for (const line of lines) {
    if (startsChunk(line, chunks.at(-1))) chunks.push({ comment: [], fields: [] });
    addLine(chunks.at(-1), line);
  }
  return chunks;
}

/** Adds a struct line to its chunk: a comment line to its comment, a field line to its fields. */
function addLine(chunk, line) {
  if (line.startsWith("\t//")) chunk.comment.push(line.replace(/^\t\/\/ ?/, ""));
  else if (/^\t\S/.test(line)) chunk.fields.push(line);
}

/** A Go comment's lines as one paragraph, with its frontend analogy note (`// > …`) and what follows left out. */
function goDoc(comment) {
  const analogy = comment.findIndex((line) => line.startsWith("> "));
  const kept = analogy === -1 ? comment : comment.slice(0, analogy);
  return oneParagraph(kept.filter(Boolean));
}

/** A struct field line: its names, type and JSON name. */
const FIELD = /^\t([A-Z][\w, ]*?)\s+([^`]+?)(?:\s+`[^`]*json:"([^",]*)[^`]*`)?$/;

/** An embedded struct's line, such as `\texif.Sanitized`. */
const EMBEDDED = /^\t([\w.]+)$/;

/**
 * The fields one struct line declares. A comment above a group of fields, such as "Width and
 * Height are …", is each one's that it names; the field right under it always gets it.
 */
function fieldsOfLine(line, doc, first) {
  const embedded = EMBEDDED.exec(line);
  if (embedded) return [{ embedded: embedded[1] }];
  const field = FIELD.exec(line);
  if (!field) return [];
  return field[1].split(/,\s*/).map((name) => ({
    name,
    type: field[2].trim(),
    json: field[3],
    doc: first || new RegExp(`\\b${name}\\b`).test(doc) ? doc : "",
  }));
}

/**
 * The exported fields of the Go struct `name` in `file`, in order, each with its doc comment as one
 * paragraph (frontend analogy notes left out), its type and its JSON name. A line that names several
 * fields (`A, B string`) gives each the same comment. An embedded struct comes back as
 * `{ embedded: "exif.Sanitized" }`.
 */
export async function goStruct(file, name) {
  return chunksOf(structLines(await read(file), name)).flatMap(({ comment, fields }) => {
    const doc = goDoc(comment);
    return fields.flatMap((line, i) => fieldsOfLine(line, doc, i === 0));
  });
}

/** A JSDoc block's lines as one paragraph, with the comment marks taken off. */
function jsDocText(lines) {
  return oneParagraph(
    lines.map((line) =>
      line
        .trim()
        .replace(/^\/\*\*\s?/, "")
        .replace(/\*\/$/, "")
        .replace(/^\*\s?/, ""),
    ),
  );
}

/** The text of an object type written over several lines, from `start` to its closing `}` at `indent`. */
function nestedBody(text, start, indent) {
  const end = text.indexOf(`\n${indent}}`, start);
  return text.slice(start, end);
}

/** One member found by `membersAt`'s pattern, with its own members when its type is an object. */
function memberOf(match, text, indent) {
  const [whole, doc = "", quoted, plain, optional, rest] = match;
  const nested = rest.trim() === "{" ? nestedBody(text, match.index + whole.length, indent) : "";
  return {
    name: quoted ?? plain,
    optional: Boolean(optional),
    doc: jsDocText(doc.split("\n")),
    members: membersAt(nested, `${indent}  `),
  };
}

/**
 * The members of a formatted type body, at one indent: each with its key, whether it's optional,
 * the JSDoc just above it as one paragraph, and for a member whose type is an object literal
 * written over several lines, that object's own members the same way.
 */
function membersAt(text, indent) {
  const member = new RegExp(
    `^${indent}(/\\*\\*[\\s\\S]*?\\*/\\n${indent})?(?:"([^"]+)"|(\\w+))(\\?)?: (.*)$`,
    "gm",
  );
  return [...text.matchAll(member)].map((match) => memberOf(match, text, indent));
}

/**
 * The members of the TypeScript interface `name` in `file` (as `pnpm fmt` writes it), in order:
 * each with its key, whether it's optional, its JSDoc as one paragraph, and for a member whose type
 * is an object literal, that object's own members the same way.
 */
export async function tsInterface(file, name) {
  const text = await read(file);
  const start = text.indexOf(`export interface ${name} {\n`);
  if (start === -1) throw new Error(`No interface ${name} in ${file}`);
  const body = text.slice(text.indexOf("{\n", start) + 2);
  return membersAt(body.slice(0, body.indexOf("\n}\n")), "  ");
}

/**
 * What a plugin part's manifest gives: the keys of its top-level object (`fields`) and of its
 * `slots` (`slots`), read from the object typed `typeName` in its `src/index.ts` or
 * `src/index.tsx`. Nothing when the part has none.
 */
export async function manifestOf(part, typeName) {
  const file = [`${part}/src/index.ts`, `${part}/src/index.tsx`].find(exists);
  if (!file) return { fields: [], slots: [] };
  const text = await read(file);
  const at = new RegExp(`: ${typeName} = \\{`).exec(text);
  if (!at) return { fields: [], slots: [] };
  const body = braced(text, at.index + at[0].length - 1);
  const fields = topLevelKeys(body, /^(\w+)\s*[:,(]/).filter((key) => key !== "id");
  const slotsAt = /\bslots:\s*\{/.exec(body);
  const slots = slotsAt
    ? [...braced(body, slotsAt.index + slotsAt[0].length - 1).matchAll(/"([\w.-]+)":/g)].map(
        (m) => m[1],
      )
    : [];
  return { fields, slots };
}

/** How much a character opens (1) or closes (-1) a bracket, or 0. */
function depthChange(char) {
  if ("{([".includes(char)) return 1;
  return "})]".includes(char) ? -1 : 0;
}

/** The text between the brace that opens at `open` and the bracket that closes it. */
function braced(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    depth += depthChange(text[i]);
    if (depth === 0) return text.slice(open + 1, i);
  }
  return text.slice(open + 1);
}

/** The key that starts at `i` in the body, if one does: it follows a space, `{` or `,`. */
function keyAt(body, i, key) {
  if (!/[\s{,]/.test(body[i - 1] ?? " ")) return undefined;
  return key.exec(body.slice(i))?.[1];
}

/**
 * The keys set at the top level of an object's body, such as a Go composite literal's `ID` and
 * `Routes`, or a manifest's `slots`.
 */
function topLevelKeys(body, key = /^([A-Z]\w*):/) {
  const keys = new Set();
  let depth = 0;
  for (const [i, char] of [...body].entries()) {
    depth += depthChange(char);
    const found = depth === 0 ? keyAt(body, i, key) : undefined;
    if (found) keys.add(found);
  }
  return [...keys];
}

/** The Go files of a folder, tests left out, from the repository root. */
export async function goFiles(dir) {
  if (!exists(dir)) return [];
  const names = await readdir(path.join(root, dir));
  return names
    .filter((n) => n.endsWith(".go") && !n.endsWith("_test.go"))
    .map((n) => `${dir}/${n}`);
}

/** Each `Type{…}` literal of the Go type in the folder's files, as the keys it sets. */
export async function goLiterals(dir, type) {
  const found = [];
  for (const file of await goFiles(dir)) {
    const text = await read(file);
    for (const match of text.matchAll(new RegExp(`\\b${type.replace(".", "\\.")}\\{`, "g")))
      found.push(topLevelKeys(braced(text, match.index + match[0].length - 1)));
  }
  return found;
}

/** A Go string literal's value, or the expression as written when it isn't one. */
function goString(expression) {
  const literal = /^"((?:[^"\\]|\\.)*)"$/.exec(expression.trim());
  return literal ? JSON.parse(`"${literal[1]}"`) : expression.trim();
}

/** The body of the plugin's `plugin.Register(plugin.Plugin{…})`, or undefined without one. */
async function registrationBody(id) {
  for (const file of await goFiles(`plugins/${id}/be-pipeline`)) {
    const text = await read(file);
    const at = text.indexOf("plugin.Register(plugin.Plugin{");
    if (at !== -1) return braced(text, text.indexOf("{", at));
  }
  return undefined;
}

/** A key's value in a Go literal's body as written, such as `true` or `"Photo Books"`. */
function goValue(body, key) {
  return new RegExp(`\\n\\t*${key}:\\s*(.+?),?\\n`).exec(body)?.[1] ?? "";
}

/**
 * A plugin's Go registration (`plugin.Register(plugin.Plugin{…})` in its be-pipeline part): the
 * fields it sets, and its name, description, the plugins it requires, and whether it's on by
 * default and needs the LLM features. Undefined for a plugin with no Go part.
 */
export async function registrationOf(id) {
  const body = await registrationBody(id);
  if (body === undefined) return undefined;
  return {
    fields: topLevelKeys(body),
    name: goString(goValue(body, "Name")) || id,
    description: goString(goValue(body, "Description")),
    requires: [...goValue(body, "Requires").matchAll(/"([^"]+)"/g)].map((m) => m[1]),
    onByDefault: goValue(body, "OnByDefault") === "true",
    needsLLM: goValue(body, "NeedsLLM") === "true",
  };
}

/**
 * The first sentence under a markdown doc's title, the one `pnpm check docs` asks for, with its
 * links kept as plain text, since they're relative to the doc they came from.
 */
export async function summaryOf(file) {
  if (!exists(file)) return "";
  const [, , summary = ""] = (await read(file)).split("\n");
  return summary.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").trim();
}

/** A list of names as a sentence, such as "a, b and c", or "none". */
export function listed(names, none = "none") {
  if (names.length === 0) return none;
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** Each plugin ID as a link to its main doc, from a file in docs/reference/. */
export function pluginLink(id) {
  return `[${id}](../../plugins/${id}/docs/README.md)`;
}
