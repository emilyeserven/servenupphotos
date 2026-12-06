import { colorView } from "#utils/color-view";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Color: the portfolio's Color page (`src/routes/color.tsx`), which shows the photos on a color
 * wheel or a black-to-white chart, and its big tile in the site menu and on the homepage
 * (`plugins/color/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "color",
  views: [colorView],
};

export default manifest;
