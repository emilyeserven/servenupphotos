import { BookImage } from "lucide-react";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Albums on the portfolio: the Albums page, a strip of photos for each album, and each album's own
 * page (`src/routes/albums/`), with its link in the site menu (`plugins/albums/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "albums",
  views: [
    {
      to: "/albums",
      label: "Albums",
      description: "The photos in each album, a strip for each.",
      icon: BookImage,
      hasContent: true,
    },
  ],
};

export default manifest;
