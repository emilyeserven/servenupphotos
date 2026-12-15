import { Grid3x3Icon } from "lucide-react";
import { GridViewsCard } from "#components/GridViewsCard";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Grid: its page in Settings, where each of the portfolio Grid's views (Square, Natural and Table)
 * is switched on or off (`plugins/grid/docs/grid.md#switching-views-off`).
 */
const manifest: PluginManifest = {
  id: "grid",
  settings: { title: "Grid", icon: Grid3x3Icon, component: GridViewsCard },
};

export default manifest;
