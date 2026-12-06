import { PhotoPagePicks } from "#components/PhotoPagePicks";
import { RelatedPhotosNavItem } from "#components/RelatedPhotosNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Related Photos: the Related Photos page (`src/routes/related-photos/`), linked from the sidebar's
 * Organize section, which finds each photo's related photos and picks them by hand, and the Photo
 * page's More like this card, which picks them for one photo (`plugins/related-photos/docs/README.md`). They're
 * kept in the plugin's own related-photos files, never in the photo files.
 */
const manifest: PluginManifest = {
  id: "related-photos",
  slots: {
    "sidebar.organize": [RelatedPhotosNavItem],
    "photo-page.sharing": [PhotoPagePicks],
  },
};

export default manifest;
