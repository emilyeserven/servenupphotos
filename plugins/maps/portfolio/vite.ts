// The Maps plugin's build step for the portfolio: after a build with MAP_PREVIEWS=1, the map's place
// pages at /maps/<kind>/<place>/ with their link preview images (plugins/maps/docs/map-link-previews.md).
import type { Plugin } from "vite";
import { mapPreviewPages } from "#map-preview/pages.ts";

/** The Vite plugin that writes the map's place pages after a build. */
export default function mapsVitePlugin(): Plugin {
  return mapPreviewPages();
}
