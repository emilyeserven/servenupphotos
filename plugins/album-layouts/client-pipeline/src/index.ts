import { AlbumLayoutSlot } from "#components/AlbumLayoutSlot";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Album Layouts: an album page's Layout tab, where its cover photos and its rows of photos with
 * text above and below each are set, saved in the plugin's own `album-layouts/` files
 * (`plugins/album-layouts/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "album-layouts",
  slots: {
    "album-page.layout": [AlbumLayoutSlot],
  },
};

export default manifest;
