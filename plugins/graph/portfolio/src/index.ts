import { ChartColumn } from "lucide-react";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Graph: the portfolio's Graph page (`src/routes/graph/`), where a visitor makes a graph of their
 * own from the Numbers page's counts, and its link in the site menu (`plugins/graph/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "graph",
  views: [
    {
      to: "/graph",
      label: "Graph",
      description:
        "A graph of your own from the Numbers page's counts, as bars, lines, a pie or dots.",
      icon: ChartColumn,
      hasContent: true,
    },
  ],
};

export default manifest;
