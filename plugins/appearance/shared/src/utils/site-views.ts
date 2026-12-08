// The portfolio's views as Settings → Appearance lists them to pick the main features, and the
// changes its buttons make to the picked list (plugins/appearance/docs/README.md#main-features).
import { placeViews } from "@servenup/shared/utils/view-placement";

/** One of the portfolio's views, as its plugin's portfolio part lists it in the site menu. */
export interface SiteView {
  /** The plugin whose view it is, by its folder name under plugins/. */
  plugin: string;
  /** The view's page, which the picked list keeps. */
  to: string;
  /** The view's name in the site menu. */
  label: string;
  /** True when its plugin makes it a main feature. */
  main?: boolean;
  /** Where its plugin puts it among the main features, lowest first. */
  order?: number;
}

/**
 * Every view a plugin adds to the portfolio's site menu, in plugin ID order, with where its plugin
 * puts it. The pipeline can't read the portfolio parts' manifests, so this list repeats them;
 * site-views.test.ts fails when a plugin's view is missing here or placed differently.
 */
export const SITE_VIEWS: SiteView[] = [
  { plugin: "albums", to: "/albums", label: "Albums" },
  { plugin: "bio", to: "/bio", label: "Bio" },
  { plugin: "books", to: "/books", label: "Books" },
  { plugin: "color", to: "/color", label: "Color", main: true, order: 30 },
  { plugin: "graph", to: "/graph", label: "Graph" },
  { plugin: "grid", to: "/grid", label: "Grid", main: true, order: 40 },
  { plugin: "likes", to: "/likes", label: "My Likes" },
  { plugin: "lucky", to: "/lucky", label: "Lucky" },
  { plugin: "maps", to: "/map", label: "Map", main: true, order: 10 },
  { plugin: "raw-vs-edited", to: "/raw-vs-edited", label: "Raw vs Edited" },
  { plugin: "stats", to: "/stats", label: "Numbers" },
  { plugin: "tags", to: "/tags", label: "Tags" },
  { plugin: "timeline", to: "/timeline", label: "Timeline", main: true, order: 20 },
];

/** The views of the plugins that are switched on, by their IDs. */
export function viewsOf(pluginIds: readonly string[]): SiteView[] {
  return SITE_VIEWS.filter((view) => pluginIds.includes(view.plugin));
}

/**
 * The picked list to change: the one saved, or, with none saved, the pages that are main features
 * now by their plugins' own choice, so the first change starts from what the site shows.
 */
function pickedNow(views: SiteView[], picked: readonly string[] | undefined): string[] {
  return picked ? [...picked] : placeViews(views, undefined).main.map((view) => view.to);
}

/** The picked list with a page added at the end as a main feature. */
export function makeMain(
  views: SiteView[],
  picked: readonly string[] | undefined,
  to: string,
): string[] {
  return [...pickedNow(views, picked).filter((page) => page !== to), to];
}

/** The picked list without a page, which makes its view a secondary feature. */
export function makeSecondary(
  views: SiteView[],
  picked: readonly string[] | undefined,
  to: string,
): string[] {
  return pickedNow(views, picked).filter((page) => page !== to);
}

/**
 * The picked list with a page moved one place earlier (-1) or later (1) among the main features
 * shown, swapping with the nearest one that has a view, so a switched-off plugin's page in between
 * keeps its place. Unchanged when it's already first or last.
 */
export function moveMain(
  views: SiteView[],
  picked: readonly string[] | undefined,
  to: string,
  by: -1 | 1,
): string[] {
  const list = pickedNow(views, picked);
  const shown = placeViews(views, list).main.map((view) => view.to);
  const other = shown[shown.indexOf(to) + by];
  if (!shown.includes(to) || other === undefined) return list;
  return list.map((page) => (page === to ? other : page === other ? to : page));
}
