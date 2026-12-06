import { CameraOverridesNavItem } from "#components/CameraOverridesNavItem";
import { OverridesSource } from "#components/OverridesSource";
import { cameraOverridesRule } from "#utils/overrides";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Camera Overrides: what to write instead of a camera's or a lens's EXIF values
 * (`src/routes/camera-overrides/`, `plugins/camera-overrides/docs/README.md`), linked from the sidebar's
 * Configuration section. Its field rules are what the Photo page and photo book captions make over
 * a photo's EXIF values, and its link is on the Photo page's Lens and overrides card.
 */
const manifest: PluginManifest = {
  id: "camera-overrides",
  slots: {
    "sidebar.configuration": [CameraOverridesNavItem],
    "photo-page.overrides": [OverridesSource],
  },
  fieldRules: cameraOverridesRule,
};

export default manifest;
