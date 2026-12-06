// The slots reference: every `<Slot id>` in the pipeline and the portfolio, what it passes and
// which plugins fill it.
import { slotUses } from "../plugins-gen.mjs";
import { listed, manifestOf, pluginIds, pluginLink, tsInterface } from "../reference-source.mjs";

/** The two hosts with slots: their source folder, slot-props file and the manifest type plugins give. */
const HOSTS = [
  {
    title: "The pipeline's slots",
    src: "apps/client-pipeline/src",
    part: "client-pipeline",
    manifest: "PluginManifest",
  },
  {
    title: "The portfolio's slots",
    src: "apps/portfolio/src",
    part: "portfolio",
    manifest: "PortfolioPluginManifest",
  },
];

/** The plugins that fill each slot of a host, by slot ID. */
async function fillers(host) {
  const byId = new Map();
  for (const id of await pluginIds()) {
    const { slots } = await manifestOf(`plugins/${id}/${host.part}`, host.manifest);
    for (const slot of slots) byId.set(slot, [...(byId.get(slot) ?? []), id]);
  }
  return byId;
}

/** What a slot passes, from its `SlotProps` entry. */
function passesText(entry) {
  if (!entry?.members.length) return "Passes nothing.";
  return `Passes ${listed(entry.members.map((m) => `\`${m.name}\``))}.`;
}

/** Where a slot is marked, from its `<Slot id>` uses. */
function whereText(id, uses) {
  const files = [...new Set(uses.filter(([, used]) => used === id).map(([file]) => `\`${file}\``))];
  return files.length ? `Marked in ${listed(files)}.` : "Marked by no file now.";
}

/** One host's slots as a list. */
async function hostSection(host) {
  const props = await tsInterface(`${host.src}/utils/slot-props.ts`, "SlotProps");
  const uses = await slotUses(host.src);
  const ids = [...new Set([...uses.map(([, id]) => id), ...props.map((p) => p.name)])].toSorted();
  const filled = await fillers(host);
  const lines = ids.map((id) => {
    const entry = props.find((p) => p.name === id);
    const doc = entry?.doc || "*No description in `SlotProps`.*";
    const by = `Filled by ${listed((filled.get(id) ?? []).map(pluginLink), "no plugin")}.`;
    return `- \`${id}\`: ${doc} ${passesText(entry)} ${whereText(id, uses)} ${by}`;
  });
  return `## ${host.title}\n\n${lines.join("\n")}`;
}

export default {
  title: "Slots",
  summary:
    "Every slot in the pipeline's and the portfolio's pages, where it's marked, what it passes and which plugins fill it, read from each host's `utils/slot-props.ts`, its `<Slot id>`s and the plugins' manifests.",
  async body() {
    return (await Promise.all(HOSTS.map(hostSection))).join("\n\n");
  },
};
