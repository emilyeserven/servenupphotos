import { SquareSplitHorizontalIcon } from "lucide-react";
import { OriginalSection } from "#components/OriginalSection";
import { originalKeys } from "#queries/raw-vs-edited";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Raw vs Edited: the Photo page's Original section, where a photo's unedited original is uploaded,
 * cropped to the part the edit shows, pixelated and marked to show on the portfolio's Raw vs Edited
 * page. Each original is kept in its own file, `raw-vs-edited/<photo ID>.json`, and Explore Bucket
 * marks its images as the portfolio's (`plugins/raw-vs-edited/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "raw-vs-edited",
  photoSections: [
    {
      id: "original",
      label: "Original",
      icon: SquareSplitHorizontalIcon,
      component: OriginalSection,
    },
  ],
  bucketKeys: originalKeys,
};

export default manifest;
