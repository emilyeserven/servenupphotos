import type { GridViewMode } from "#utils/grid-views";

/**
 * Which of the Grid's views the site offers. Set one to false and the next build leaves its
 * button out, and a link asking for it (`?view=natural`) opens the first view left on instead.
 * With every one off, the Grid still shows Square tiles, with no view buttons
 * (docs/portfolio-grid.md#switching-views-off).
 */
export const GRID_VIEWS_ON: Record<GridViewMode, boolean> = {
  square: true,
  natural: true,
  table: true,
};
