import { smartAlbumsPicker } from "#utils/smart-album-files";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Smart Albums on the portfolio: each Smart Album's page, its strip on the Albums page, the Grid's
 * Groups filter and its counts and a spotlight zone showing it all see the photos its rules match
 * (`plugins/smart-albums/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "smart-albums",
  albumPicker: smartAlbumsPicker,
};

export default manifest;
