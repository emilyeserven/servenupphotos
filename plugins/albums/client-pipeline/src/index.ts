import { AlbumsNavItem } from "#components/AlbumsNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Albums: the Albums list, each album's page with its Photos, Info and Layout tabs
 * (`src/routes/albums/`) and Album Suggestions (`src/routes/albums/suggestions/`), linked from the
 * sidebar's Organize section (`plugins/albums/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "albums",
  slots: {
    "sidebar.organize": [AlbumsNavItem],
  },
};

export default manifest;
