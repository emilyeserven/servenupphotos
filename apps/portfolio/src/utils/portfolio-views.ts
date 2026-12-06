import type { LucideIcon } from "lucide-react";
import { BookImage, CalendarClock, Grid3x3 } from "lucide-react";
import type { PluginView } from "#utils/plugin-manifest";
import { portfolioPlugins } from "#utils/plugins.gen";

export interface PortfolioView {
  to: "/timeline" | "/albums" | "/grid";
  label: string;
  description: string;
  icon: LucideIcon;
  /** False for a view that's linked but not ready to visit yet. */
  enabled: boolean;
  /**
   * True for a lesser view (Albums, Tags): the site menu lists it in small text under the
   * big icon tiles, and the homepage leaves it out.
   */
  minor?: boolean;
  /** Where a main view's tile sits among the big tiles, lowest first, as a plugin's `order` does. */
  order?: number;
}

/**
 * Where each main view's tile sits, lowest first, so the plugins' main views can sit between the
 * portfolio's own: the Maps plugin's Map at 10, the Timeline at 20, the Color plugin's Color at 30
 * and the Grid at 40.
 */
const MAIN_VIEW_ORDER = { timeline: 20, grid: 40 };

// The Timeline and the Grid are big tiles, placed among the plugins' main views by their order.
const portfolioViews: PortfolioView[] = [
  {
    to: "/timeline",
    label: "Timeline",
    description: "Photos arranged chronologically by when they were taken.",
    icon: CalendarClock,
    enabled: true,
    order: MAIN_VIEW_ORDER.timeline,
  },
  {
    to: "/grid",
    label: "Grid",
    description: "Every photo as a gallery grid, or as a sortable table of their details.",
    icon: Grid3x3,
    enabled: true,
    order: MAIN_VIEW_ORDER.grid,
  },
  {
    to: "/albums",
    label: "Albums",
    description: "The photos in each album, a strip for each.",
    icon: BookImage,
    enabled: true,
    minor: true,
  },
];

/** A plugin's page as the site menu lists it, which carries no filters to it: a main view or a lesser one. */
export type MenuView =
  | PortfolioView
  | (PluginView & { enabled: true; minor: boolean; plugin: true });

/** The pages the switched-on plugins list in the site menu, while they have something to show. */
const pluginViews: MenuView[] = portfolioPlugins.flatMap((p) =>
  (p.views ?? [])
    .filter((view) => view.hasContent)
    .map((view) => ({
      ...view,
      enabled: true as const,
      minor: !view.main,
      plugin: true as const,
    })),
);

/**
 * The main views, shown as big icon tiles in the site menu and on the homepage, the plugins' and
 * the portfolio's own together by their order: Map, Timeline, Color, Grid.
 */
export const mainViews: MenuView[] = [
  ...pluginViews.filter((view) => !view.minor),
  ...portfolioViews.filter((view) => !view.minor),
].toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0));

/** The lesser views, listed in small text under the site menu's tiles, with the plugins' pages after them. */
export const minorViews: MenuView[] = [
  ...portfolioViews.filter((view) => view.minor),
  ...pluginViews.filter((view) => view.minor),
];

export function getPortfolioView(to: PortfolioView["to"]): PortfolioView {
  const view = portfolioViews.find((v) => v.to === to);
  if (!view) throw new Error(`Unknown portfolio view: ${to}`);
  return view;
}
