import { Hash } from "lucide-react";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Stats: the portfolio's Numbers page (`src/routes/stats/`), which counts the photos by gear, place
 * and time, and its link in the site menu (`plugins/stats/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "stats",
  views: [
    {
      to: "/stats",
      label: "Numbers",
      description: "The photos counted by gear, place and time.",
      icon: Hash,
      hasContent: true,
    },
  ],
};

export default manifest;
