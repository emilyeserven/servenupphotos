import type { PluginView } from "#utils/plugin-manifest";
import { portfolioPlugins } from "#utils/plugins.gen";
import { placeViews } from "@servenup/shared/utils/view-placement";

/** A plugin's page as the site menu lists it: a main view, such as the Grid, or a lesser one, such as Albums. */
export type MenuView = PluginView & {
  /**
   * True for a lesser view, such as the Albums and Tags plugins' pages: the site menu lists it in
   * small text under the big icon tiles, and the homepage leaves it out while any main view is on.
   */
  minor: boolean;
};

/** The pages the switched-on plugins list in the site menu, while they have something to show. */
const pluginViews: PluginView[] = portfolioPlugins.flatMap((p) =>
  (p.views ?? []).filter((view) => view.hasContent),
);

/**
 * The pages the site's owner made main views, in order, when a switched-on plugin gives them, such
 * as the Appearance plugin's Settings page; without one, each view's own plugin decides.
 */
const pickedMainViews = portfolioPlugins.find((p) => p.mainViews)?.mainViews;

const placed = placeViews(pluginViews, pickedMainViews);

/**
 * The main views, shown as big icon tiles in the site menu and on the homepage: the ones the
 * site's owner picked, in their order, or else each plugin's own by their order (the Maps plugin's
 * Map 10, the Timeline plugin's Timeline 20, the Color plugin's Color 30 and the Grid plugin's
 * Grid 40). Empty when there's none.
 */
export const mainViews: MenuView[] = placed.main.map((view) => ({ ...view, minor: false }));

/** The lesser views, listed in small text under the site menu's tiles, plugin by plugin in ID order. */
export const minorViews: MenuView[] = placed.minor.map((view) => ({ ...view, minor: true }));
