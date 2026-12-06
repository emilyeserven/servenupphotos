import { luckyView } from "#utils/lucky-view";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Lucky: the portfolio's Lucky page (`src/routes/lucky/`), which shows a few rows of photos picked
 * at random from the ones the Grid's filters leave, and its link in the site menu
 * (`plugins/lucky/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "lucky",
  views: [luckyView],
};

export default manifest;
