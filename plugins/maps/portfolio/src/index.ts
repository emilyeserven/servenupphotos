import { MapPin } from "lucide-react";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Maps: the Map (`src/routes/map.tsx`, at the `/map` it claims), the first big tile in the site menu
 * and on the homepage, and its place pages at the `/maps/<kind>/<place>` it claims, which the build
 * writes with link preview images (`vite.ts`, plugins/maps/docs/README.md).
 */
const manifest: PortfolioPluginManifest = {
  id: "maps",
  views: [
    {
      to: "/map",
      label: "Map",
      description: "Photos plotted by where they were taken.",
      icon: MapPin,
      hasContent: true,
      main: true,
      order: 10,
    },
  ],
};

export default manifest;
