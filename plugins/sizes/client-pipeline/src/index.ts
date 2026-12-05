import { SizesNavItem } from "#components/SizesNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Manage Sizes: the page that lists every uploaded original with which of its resized versions and
 * Square Thumbnail are in the bucket, and makes or remakes them (`src/routes/sizes/`), with its
 * link in the sidebar's Configuration section (`docs/manage-sizes.md`).
 */
const manifest: PluginManifest = {
  id: "sizes",
  slots: { "sidebar.configuration": [SizesNavItem] },
};

export default manifest;
