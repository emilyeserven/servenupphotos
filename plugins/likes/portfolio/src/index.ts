import { Heart } from "lucide-react";
import { LikeButton } from "#components/LikeButton";
import { viewerLikes } from "#utils/viewer-likes";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Likes on the portfolio: the photo viewer's heart button, double tap and Z and X keys, and the My
 * Likes page (`src/routes/likes/`) that lists what this browser liked, with its link in the site
 * menu (`plugins/likes/docs/portfolio-likes.md`). With the plugin off, the viewer has no way to like a photo.
 */
const manifest: PortfolioPluginManifest = {
  id: "likes",
  views: [
    {
      to: "/likes",
      label: "My Likes",
      description: "The photos liked in this browser, with a list of their titles to copy.",
      icon: Heart,
      hasContent: true,
    },
  ],
  slots: { "photo-viewer.end-buttons": [LikeButton] },
  photoViewer: viewerLikes,
};

export default manifest;
