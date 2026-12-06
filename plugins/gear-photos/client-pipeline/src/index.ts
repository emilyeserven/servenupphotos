import { GearInfoDescriptionSlot, GearInfoPictureSlot } from "#components/GearInfoSlots";
import { GearPhotosNavItem } from "#components/GearPhotosNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Gear Pictures: the Gear Pictures page, where each camera and lens gets a picture cropped to 267 ×
 * 200 and a few words (`src/routes/gear-photos/`, `plugins/gear-photos/docs/README.md`), linked from the
 * sidebar's Configuration section. It also fills the Gallery's Gear & settings info pane with the
 * picture, or a drawing when there is none, and the words.
 */
const manifest: PluginManifest = {
  id: "gear-photos",
  slots: {
    "sidebar.configuration": [GearPhotosNavItem],
    "gear-info.picture": [GearInfoPictureSlot],
    "gear-info.description": [GearInfoDescriptionSlot],
  },
};

export default manifest;
