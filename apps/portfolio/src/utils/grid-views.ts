import type { TileMode } from "#components/photo-tiles";
import type { ViewChoice } from "#components/view-switcher";

/** The Grid's views, by the `?view=` each is kept as: Square and Natural tiles, and the Table. */
export type GridViewMode = TileMode | "table";

/** A list of views with at least one in it, as the Grid always has. */
export type SomeViews<T extends GridViewMode> = [ViewChoice<T>, ...ViewChoice<T>[]];

/**
 * The Grid's views in their buttons' order, less the ones switched off, or only the first of all
 * of them when every one is off, so the Grid always has a way to show its photos.
 */
export function switchedOnViews<T extends GridViewMode>(
  views: SomeViews<T>,
  on: Record<GridViewMode, boolean>,
): SomeViews<T> {
  const [first, ...rest] = views.filter((view) => on[view.mode]);
  return first ? [first, ...rest] : [views[0]];
}

/**
 * The view the Grid shows: the one the URL asks for while it's switched on, or else the first,
 * which is the default and is left out of the URL.
 */
export function gridViewFor<T extends GridViewMode>(
  views: SomeViews<T>,
  requested: GridViewMode | undefined,
): T {
  return (views.find((view) => view.mode === requested) ?? views[0]).mode;
}
