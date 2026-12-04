import type { LucideIcon } from "lucide-react";
import type { FileRoutesByTo } from "#routeTree.gen";

/**
 * A page a plugin adds to the site menu, listed with the lesser views (Albums, Tags, …) under the
 * big tiles. The homepage leaves it out.
 */
export interface PluginView {
  /** The plugin's page, under `/<plugin ID>`. */
  to: keyof FileRoutesByTo;
  label: string;
  /** One sentence on what the page shows. */
  description: string;
  icon: LucideIcon;
  /** False while the page has nothing to show, such as a bio with no text or photos; the menu then leaves it out. */
  hasContent: boolean;
}

/**
 * What a plugin's portfolio part (`plugins/<id>/portfolio/src/index.ts`) adds to the portfolio:
 * its ID and the pages it lists in the site menu. Its pages themselves are file routes in its
 * `src/routes/<id>/`, merged into the portfolio's route tree by `vite.config.ts`
 * (docs/plugin-architecture.md).
 */
export interface PortfolioPluginManifest {
  /** The plugin's folder name under plugins/, such as "bio". */
  id: string;
  /** The pages it lists in the site menu. */
  views?: PluginView[];
}
