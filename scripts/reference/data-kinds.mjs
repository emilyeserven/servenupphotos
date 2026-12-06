// The data kinds reference: every kind of photo data file, from scripts/data-kinds.json.
import { pluginLink, read } from "../reference-source.mjs";

export default {
  title: "Data kinds",
  summary:
    "Every kind of photo data file in `apps/portfolio/src/data`, its folder and the combined list Commit makes of it, from `scripts/data-kinds.json`.",
  async body() {
    const kinds = JSON.parse(await read("scripts/data-kinds.json"));
    const line = (k) => `- \`${k.folder}/\` → \`${k.folder}/${k.all}\``;
    const host = kinds.filter((k) => !k.plugin).map(line);
    const plugins = kinds
      .filter((k) => k.plugin)
      .map((k) => `${line(k)}, kept by ${pluginLink(k.plugin)}`);
    return `## The host's kinds\n\n${host.join("\n")}\n\n## Plugins' kinds\n\n${plugins.join("\n")}`;
  },
};
