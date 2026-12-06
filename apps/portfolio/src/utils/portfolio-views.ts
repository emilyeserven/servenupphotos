import type { LucideIcon } from "lucide-react";
import { BookImage, CalendarClock, Grid3x3, Palette } from "lucide-react";
import type { PluginView } from "#utils/plugin-manifest";
import { portfolioPlugins } from "#utils/plugins.gen";

export interface PortfolioView {
  to: "/timeline" | "/albums" | "/grid" | "/color";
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
}

// In the order the site menu and the homepage show them: Timeline, Color and Grid as the big tiles,
// after the plugins' main views (the Maps plugin's Map).
const portfolioViews: PortfolioView[] = [
  {
    to: "/timeline",
    label: "Timeline",
    description: "Photos arranged chronologically by when they were taken.",
    icon: CalendarClock,
    enabled: true,
  },
  {
    to: "/color",
    label: "Color",
    description: "Photos browsed by color and vividness.",
    icon: Palette,
    enabled: true,
  },
  {
    to: "/grid",
    label: "Grid",
    description: "Every photo as a gallery grid, or as a sortable table of their details.",
    icon: Grid3x3,
    enabled: true,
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
 * The main views, shown as big icon tiles in the site menu and on the homepage: the plugins' own
 * first, such as the Map, then the portfolio's.
 */
export const mainViews: MenuView[] = [
  ...pluginViews.filter((view) => !view.minor),
  ...portfolioViews.filter((view) => !view.minor),
];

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
