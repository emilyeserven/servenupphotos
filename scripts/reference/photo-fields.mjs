// The photo fields reference: every field of a photo's JSON file, from the backend's photoJSON and
// exif.Sanitized structs and their doc comments.
import { goStruct } from "../reference-source.mjs";

/** The Go structs that make up a photo file, and where each is defined. */
const STRUCTS = {
  photoJSON: "apps/be-pipeline/internal/github/publish.go",
  "exif.Sanitized": "apps/be-pipeline/internal/exif/sanitize.go",
};

/** The fields of a struct that a photo file has, with an embedded struct's fields put in its place. */
async function fieldsOf(name) {
  const fields = await goStruct(STRUCTS[name], name.replace(/^\w+\./, ""));
  const expanded = await Promise.all(fields.map((f) => (f.embedded ? fieldsOf(f.embedded) : [f])));
  return expanded.flat().filter((f) => f.json && f.json !== "-");
}

export default {
  title: "Photo fields",
  summary:
    "Every field of a photo's JSON file (`photos/<name>.json`), with the doc comment of the backend field that writes it, read from `photoJSON` in `internal/github/publish.go` and `exif.Sanitized` in `internal/exif/sanitize.go`.",
  async body() {
    // A field both structs name, such as `title`, is written once, with whichever comment it has.
    const docs = new Map();
    for (const f of await fieldsOf("photoJSON")) docs.set(f.json, docs.get(f.json) || f.doc);
    const lines = [...docs].map(([json, doc]) => `- \`${json}\`: ${doc || "*No description.*"}`);
    return `Fields a plugin keeps in a file of its own (a \`PhotoKey\` data kind, such as \`places\`) aren't here; see [Data kinds](data-kinds.md).\n\n${lines.join("\n")}`;
  },
};
