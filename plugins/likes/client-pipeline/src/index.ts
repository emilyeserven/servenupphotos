import { LikesNavItem } from "#components/LikesNavItem";
import { likersByPhoto } from "#queries/likes";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Likes: User Likes, where the photos people liked on the portfolio's My Likes page are imported
 * one list per person (`src/routes/likes/`), and Shared Likes, which finds the photos several of
 * them liked (`src/routes/likes/shared/`), linked from the sidebar's Publish section
 * (`plugins/likes/docs/README.md`, `plugins/likes/docs/shared-likes.md`). It also tells the Gallery who liked each photo,
 * for its heart badges and the Groups picker's Likes.
 */
const manifest: PluginManifest = {
  id: "likes",
  slots: {
    "sidebar.publish": [LikesNavItem],
  },
  likedBy: likersByPhoto,
};

export default manifest;
