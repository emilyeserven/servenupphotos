import { GraphPresetsNavItem } from "#components/GraphPresetsNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Graph: the Graph Presets page (`src/routes/graphs/`), where the portfolio Graph page's ready-made
 * graphs and preset groups are kept, linked from the sidebar's Publish section (`docs/graph.md`).
 */
const manifest: PluginManifest = {
  id: "graphs",
  slots: {
    "sidebar.publish": [GraphPresetsNavItem],
  },
};

export default manifest;
