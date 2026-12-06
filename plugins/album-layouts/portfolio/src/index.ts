import { albumLayouts } from "#utils/album-layout-files";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Album Layouts on the portfolio: each album's covers on the Albums page, and its page's rows of
 * photos with text above and below each (`plugins/album-layouts/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "album-layouts",
  albumLayouts,
};

export default manifest;
