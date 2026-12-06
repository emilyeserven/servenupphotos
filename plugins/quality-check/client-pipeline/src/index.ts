import { ShieldCheckIcon } from "lucide-react";
import { createElement } from "react";
import { QualityCheckCard } from "#components/QualityCheckCard";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Quality Check: the Update Data subpage that looks for what should be fixed before a photo is
 * posted (a crop that isn't a house aspect ratio, license plates or faces to pixelate, a photo
 * without a place) and flags the photos that fail for re-edit (`plugins/quality-check/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "quality-check",
  updateDataSections: [
    {
      slug: "quality-check",
      title: "Quality Check",
      icon: ShieldCheckIcon,
      render: () => createElement(QualityCheckCard),
    },
  ],
};

export default manifest;
