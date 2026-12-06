import { CustomLensesNavItem } from "#components/CustomLensesNavItem";
import { CustomLensPicker } from "#components/CustomLensPicker";
import { customLensRule } from "#utils/lens-rule";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Custom Lenses: the page that adds lenses the EXIF doesn't name well, such as manual ones
 * (`src/routes/lenses/`, `plugins/lenses/docs/README.md`), linked from the sidebar's Configuration
 * section, and the dropdown picking one on the Photo page. Its field rules give a photo its lens's
 * fields, after Camera Overrides'.
 */
const manifest: PluginManifest = {
  id: "lenses",
  slots: {
    "sidebar.configuration": [CustomLensesNavItem],
    "photo-page.lens": [CustomLensPicker],
  },
  fieldRules: customLensRule,
};

export default manifest;
