import { SAVED_LOOK } from "#utils/saved-look";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Appearance: the look picked in the pipeline's Settings → Appearance. Its `vite.ts` writes the
 * look's colors, font and corners over the portfolio's theme on every page, and it hands the site
 * the views picked as main features; it adds no pages, menu entries or slots
 * (`plugins/appearance/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "appearance",
  mainViews: SAVED_LOOK?.mainViews,
};

export default manifest;
