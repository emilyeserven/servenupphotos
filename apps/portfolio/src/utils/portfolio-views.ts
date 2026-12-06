import type { PluginView } from "#utils/plugin-manifest";
import { portfolioPlugins } from "#utils/plugins.gen";

/** A plugin's page as the site menu lists it: a main view, such as the Grid, or a lesser one, such as Albums. */
export type MenuView = PluginView & {
  /**
   * True for a lesser view, such as the Albums and Tags plugins' pages: the site menu lists it in
   * small text under the big icon tiles, and the homepage leaves it out while any main view is on.
   */
  minor: boolean;
};

/** The pages the switched-on plugins list in the site menu, while they have something to show. */
const pluginViews: MenuView[] = portfolioPlugins.flatMap((p) =>
  (p.views ?? []).filter((view) => view.hasContent).map((view) => ({ ...view, minor: !view.main })),
);

/**
 * The main views, shown as big icon tiles in the site menu and on the homepage, by their order:
 * the Maps plugin's Map (10), the Timeline plugin's Timeline (20), the Color plugin's Color (30)
 * and the Grid plugin's Grid (40). Empty when every one of those plugins is off.
 */
export const mainViews: MenuView[] = pluginViews
  .filter((view) => !view.minor)
  .toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0));

/** The lesser views, listed in small text under the site menu's tiles, plugin by plugin in ID order. */
export const minorViews: MenuView[] = pluginViews.filter((view) => view.minor);
