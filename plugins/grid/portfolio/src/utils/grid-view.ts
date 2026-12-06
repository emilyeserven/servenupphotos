import { Grid3x3 } from "lucide-react";
import type { PluginView } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * The Grid as the site menu and the homepage list it, the last big tile after Color, and as its
 * placeholder card shows it while no photo has resized versions to show.
 */
export const gridView: PluginView = {
  to: "/grid",
  label: "Grid",
  description: "Every photo as a gallery grid, or as a sortable table of their details.",
  icon: Grid3x3,
  hasContent: true,
  main: true,
  order: 40,
  // Its link carries the filters and text search from the page it's on and opens it as it was
  // last left (view, size, sort, Table columns), as it did before it was a plugin.
  carriesFilters: true,
  searchBox: true,
};
