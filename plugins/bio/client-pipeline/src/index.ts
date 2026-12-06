import { BioNavItem } from "#components/BioNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Bio: the page where the bio the portfolio shows about you is written, with its photos in order
 * (`src/routes/bio/`), and its link in the sidebar's Publish section (`plugins/bio/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "bio",
  slots: {
    "sidebar.publish": [BioNavItem],
  },
};

export default manifest;
