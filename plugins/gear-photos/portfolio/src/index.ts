import { GearInfoDescriptionSlot, GearInfoPictureSlot } from "#components/GearInfoSlots";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Gear Pictures: the picture of each camera and lens, or a drawing when it has none, and the few words
 * about it, in the Gear & settings info pane (`plugins/gear-photos/docs/README.md`). With the plugin off, the
 * pane shows neither.
 */
const manifest: PortfolioPluginManifest = {
  id: "gear-photos",
  slots: {
    "gear-info.picture": [GearInfoPictureSlot],
    "gear-info.description": [GearInfoDescriptionSlot],
  },
};

export default manifest;
