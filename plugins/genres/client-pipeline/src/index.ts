import { GenresNavItem } from "#components/GenresNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Genres: the Genres list and each genre's page (`src/routes/genres/`), Reorganize Genres
 * (`src/routes/genres/reorganize/`) and Genre Suggestions (`src/routes/genres/suggestions/`), linked
 * from the sidebar's Organize section (`plugins/genres/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "genres",
  slots: {
    "sidebar.organize": [GenresNavItem],
  },
};

export default manifest;
