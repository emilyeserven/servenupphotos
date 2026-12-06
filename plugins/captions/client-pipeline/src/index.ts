import { CaptionTemplatesNavItem } from "#components/CaptionTemplatesNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Caption Templates: the page that keeps captions for social media posts and the Photo Book, with
 * placeholders for a photo's fields (`src/routes/captions/`, `plugins/captions/docs/README.md`),
 * linked as Captions from the sidebar's Publish section.
 */
const manifest: PluginManifest = {
  id: "captions",
  slots: {
    "sidebar.publish": [CaptionTemplatesNavItem],
  },
};

export default manifest;
