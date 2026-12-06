// The manifests reference: every field of a plugin's pipeline and portfolio manifest, and which
// plugins give it.
import { listed, manifestOf, pluginIds, pluginLink, tsInterface } from "../reference-source.mjs";

/** Each host's manifest type, where it's defined and the plugin part that exports one. */
const MANIFESTS = [
  {
    title: "The pipeline's manifest (`PluginManifest`)",
    file: "apps/client-pipeline/src/utils/plugin-manifest.ts",
    type: "PluginManifest",
    part: "client-pipeline",
  },
  {
    title: "The portfolio's manifest (`PortfolioPluginManifest`)",
    file: "apps/portfolio/src/utils/plugin-manifest.ts",
    type: "PortfolioPluginManifest",
    part: "portfolio",
  },
];

/** One manifest type's fields, each with its JSDoc and the plugins that give it. */
async function section(manifest) {
  const fields = await tsInterface(manifest.file, manifest.type);
  const givers = new Map();
  for (const id of await pluginIds()) {
    const { fields: given } = await manifestOf(`plugins/${id}/${manifest.part}`, manifest.type);
    for (const field of given) givers.set(field, [...(givers.get(field) ?? []), id]);
  }
  const lines = fields.map((f) => {
    const by =
      f.name === "id"
        ? ""
        : ` Given by ${listed((givers.get(f.name) ?? []).map(pluginLink), "no plugin")}.`;
    return `- \`${f.name}\`: ${f.doc || "*No description.*"}${by}`;
  });
  return `## ${manifest.title}\n\nDefined in \`${manifest.file}\`; each plugin's \`${manifest.part}/src/index.ts\` exports one.\n\n${lines.join("\n")}`;
}

export default {
  title: "Plugin manifests",
  summary:
    "Every field a plugin's client-pipeline or portfolio part can give in its manifest, with what the host does with it and which plugins give it, read from the manifest types' comments and each plugin's `src/index.ts`.",
  async body() {
    return (await Promise.all(MANIFESTS.map(section))).join("\n\n");
  },
};
