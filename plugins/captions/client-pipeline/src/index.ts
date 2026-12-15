import { CaptionTemplatesNavItem } from "#components/CaptionTemplatesNavItem";
import { captionTemplates } from "#queries/captions";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Caption Templates: the page that keeps captions for social media posts and the Photo Book, with
 * placeholders for a photo's fields (`src/routes/captions/`, `plugins/captions/docs/README.md`),
 * linked as Captions from the sidebar's Publish section. It gives the host the templates, which
 * the Photo page's Generate, the Photo Book's captions and Instagram's Planned Posts fill in.
 */
const manifest: PluginManifest = {
  id: "captions",
  slots: {
    "sidebar.publish": [CaptionTemplatesNavItem],
  },
  captionTemplates,
};

export default manifest;
