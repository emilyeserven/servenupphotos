import { SAVED_LOOK } from "#utils/saved-look";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Appearance: the look picked in the pipeline's Settings → Appearance. Its `vite.ts` writes the
 * look's colors, font and corners over the portfolio's theme on every page and puts the site's
 * name in the browser tab, and it hands the site the views picked as main features and its name,
 * logo and homepage layout; it adds no pages, menu entries or slots
 * (`plugins/appearance/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "appearance",
  mainViews: SAVED_LOOK?.mainViews,
  siteLook: SAVED_LOOK && {
    name: SAVED_LOOK.siteName,
    logo: SAVED_LOOK.logo,
    homepage: SAVED_LOOK.homepage,
  },
};

export default manifest;
