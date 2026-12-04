import { ChartColumn } from "lucide-react";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Graph: the portfolio's Graph page (`src/routes/graphs/`), where a visitor makes a graph of their
 * own from the Numbers page's counts, and its link in the site menu (`docs/graph.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "graphs",
  views: [
    {
      to: "/graphs",
      label: "Graph",
      description:
        "A graph of your own from the Numbers page's counts, as bars, lines, a pie or dots.",
      icon: ChartColumn,
      hasContent: true,
    },
  ],
};

export default manifest;
