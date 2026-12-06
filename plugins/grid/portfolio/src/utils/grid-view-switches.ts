import { gridViewsOn, type GridViewSwitch } from "#utils/grid-views";
import { localFile } from "@servenup/shared/utils/localize";

// GRIDVIEWS.json is there once a view's switch has been committed, and GRIDVIEWS.local.json only
// locally (`pnpm photos:local`); a glob doesn't fail when they're missing.
const committed = Object.values(
  import.meta.glob<GridViewSwitch[]>("@servenup/photo-data/grid-views/GRIDVIEWS.json", {
    eager: true,
    import: "default",
  }),
)[0];
const local = localFile(
  import.meta.glob<GridViewSwitch[]>("@servenup/photo-data/grid-views/GRIDVIEWS.local.json", {
    eager: true,
    import: "default",
  }),
);

/**
 * Which of the Grid's views the site offers, from the switches in the pipeline's Settings → Grid
 * views (GRIDVIEWS.json). A view with no switch saved is on (plugins/grid/docs/grid.md#switching-views-off).
 */
export const GRID_VIEWS_ON = gridViewsOn(local ?? committed ?? []);
