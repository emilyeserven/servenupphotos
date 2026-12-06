import { CustomLensesNavItem } from "#components/CustomLensesNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Custom Lenses: the page that adds lenses the EXIF doesn't name well, such as manual ones, to pick
 * on the Photo page (`src/routes/lenses/`, `plugins/lenses/docs/README.md`), linked from the
 * sidebar's Configuration section.
 */
const manifest: PluginManifest = {
  id: "lenses",
  slots: {
    "sidebar.configuration": [CustomLensesNavItem],
  },
};

export default manifest;
