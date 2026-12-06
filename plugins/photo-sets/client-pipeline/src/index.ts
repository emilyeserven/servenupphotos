import { PhotoSetsNavItem } from "#components/PhotoSetsNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Photo Sets: the Photo Sets page (`src/routes/photo-sets/`), where a few photos are kept together
 * as one marker on the portfolio's map at every zoom, linked from the sidebar's Organize section
 * (`plugins/photo-sets/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "photo-sets",
  slots: {
    "sidebar.organize": [PhotoSetsNavItem],
  },
};

export default manifest;
