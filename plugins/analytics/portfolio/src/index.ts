import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Analytics: Umami's visit counting on the published portfolio. Its `vite.ts` adds Umami's script
 * tag to every page; it adds no pages, menu entries or slots (`plugins/analytics/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "analytics",
};

export default manifest;
