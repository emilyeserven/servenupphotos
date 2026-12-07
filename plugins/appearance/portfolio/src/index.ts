import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Appearance: the look picked in the pipeline's Settings → Appearance. Its `vite.ts` writes that
 * look over the portfolio's theme on every page; it adds no pages, menu entries or slots
 * (`plugins/appearance/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "appearance",
};

export default manifest;
