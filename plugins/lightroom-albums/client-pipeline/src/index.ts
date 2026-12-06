import { LightroomAlbumsNavItem } from "#components/LightroomAlbumsNavItem";
import { NextUpAlbumsCard } from "#components/NextUpAlbumsCard";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Lightroom Albums: the page that plans Lightroom albums by stage and its Import page
 * (`src/routes/lightroom-albums/`), its link in the sidebar's Pipeline section, and the Next up
 * albums card on the Dashboard (`plugins/lightroom-albums/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "lightroom-albums",
  slots: {
    "sidebar.pipeline": [LightroomAlbumsNavItem],
    "dashboard.cards": [NextUpAlbumsCard],
  },
};

export default manifest;
