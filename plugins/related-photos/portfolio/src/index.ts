import { MoreLikeThis, RelatedButton } from "#components/MoreLikeThis";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Related Photos: the photo viewer's More like this drawer and the Related button that opens it,
 * listing each photo's related photos from RELATEDPHOTOS.json (`plugins/related-photos/docs/README.md`). With the
 * plugin off, the viewer has neither.
 */
const manifest: PortfolioPluginManifest = {
  id: "related-photos",
  slots: {
    "photo-viewer.buttons": [RelatedButton],
    "photo-viewer.drawer": [MoreLikeThis],
  },
};

export default manifest;
