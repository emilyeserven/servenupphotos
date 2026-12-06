import { gridView } from "#utils/grid-view";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Grid: the portfolio's Grid (`src/routes/grid.tsx`, at `/grid`), which shows every photo as
 * Square or Natural tiles or as a sortable Table, and its big tile in the site menu and on the
 * homepage. Older `/table` links still go to its Table view (`src/routes/table.tsx`)
 * (plugins/grid/docs/README.md).
 */
const manifest: PortfolioPluginManifest = {
  id: "grid",
  views: [gridView],
};

export default manifest;
