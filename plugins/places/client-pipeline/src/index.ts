import { PlacesNavItem } from "#components/PlacesNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Places: the Places page (`src/routes/places/`), Location Names, Bulk Places and Localizations
 * (`src/routes/places/<page>/`), linked from the sidebar's Organize section
 * (`plugins/places/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "places",
  slots: {
    "sidebar.organize": [PlacesNavItem],
  },
};

export default manifest;
