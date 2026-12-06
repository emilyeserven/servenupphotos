import { SquareSplitHorizontal } from "lucide-react";
import { shownOriginals } from "virtual:raw-vs-edited";
import { RawVsEditedLink } from "#components/RawVsEditedLink";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Raw vs Edited: the portfolio's Raw vs Edited page (`src/routes/raw-vs-edited/`), which shows
 * photos next to their unedited originals, its link in the site menu while any original is shown,
 * and the photo viewer's button that opens a photo there (`plugins/raw-vs-edited/docs/README.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "raw-vs-edited",
  views: [
    {
      to: "/raw-vs-edited",
      label: "Raw vs Edited",
      description: "A few photos next to their unedited originals, to see what editing changed.",
      icon: SquareSplitHorizontal,
      // From the build-time list, so the site menu needn't load every photo to know.
      hasContent: Object.keys(shownOriginals).length > 0,
    },
  ],
  slots: { "photo-viewer.buttons": [RawVsEditedLink] },
};

export default manifest;
