import { Tags } from "lucide-react";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Tags on the portfolio: the Tags page (`src/routes/tags/`), every tag with a few of its photos,
 * each under its parent tag, with its link in the site menu (`plugins/tags/docs/portfolio-tags.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "tags",
  views: [
    {
      to: "/tags",
      label: "Tags",
      description: "Every tag with a few of its photos, each tag under its parent tag.",
      icon: Tags,
      hasContent: true,
    },
  ],
};

export default manifest;
