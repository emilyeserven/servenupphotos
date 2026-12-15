/** What placing a view needs to know about it: its page, and where its plugin puts it by default. */
interface PlaceableView {
  /** The view's page, such as "/map". */
  to: string;
  /** True when its plugin makes it a main view. */
  main?: boolean;
  /** Where its plugin puts it among the main views, lowest first. */
  order?: number;
}

/**
 * The views split into main ones, shown as big tiles in the portfolio's site menu and on its
 * homepage, and lesser ones, listed under them. With `picked` (the pages the site's owner made
 * main, in order) the main views are those, in that order, and every other view is a lesser one;
 * a picked page with no view, such as a switched-off plugin's, is skipped. Without it, each
 * view's plugin decides: its `main` views by their `order`. The lesser views keep the order given.
 */
export function placeViews<T extends PlaceableView>(
  views: T[],
  picked: readonly string[] | undefined,
): { main: T[]; minor: T[] } {
  if (!picked) {
    return {
      main: views.filter((view) => view.main).toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      minor: views.filter((view) => !view.main),
    };
  }
  return {
    main: [...new Set(picked)].flatMap((to) => views.filter((view) => view.to === to)),
    minor: views.filter((view) => !picked.includes(view.to)),
  };
}
