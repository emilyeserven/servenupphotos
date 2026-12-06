import { CalendarClock } from "lucide-react";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Timeline: the photos by month and day (`src/routes/timeline.tsx`, at `/timeline`), a big tile in
 * the site menu and on the homepage between the Map and Color (`order`). Other plugins add to it through their manifest's
 * `timeline`, as Trips adds its names, route sketches and trip line maps
 * (plugins/timeline/docs/README.md).
 */
const manifest: PortfolioPluginManifest = {
  id: "timeline",
  views: [
    {
      to: "/timeline",
      label: "Timeline",
      description: "Photos arranged chronologically by when they were taken.",
      icon: CalendarClock,
      hasContent: true,
      main: true,
      order: 20,
      carriesFilters: true,
      searchBox: true,
    },
  ],
};

export default manifest;
