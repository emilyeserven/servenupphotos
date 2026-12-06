import committedLayouts from "@servenup/photo-data/album-layouts/ALBUMLAYOUTS.json";
import { type AlbumLayout, isAlbumLayout } from "@servenup/shared/utils/album-layouts";
import { localFile } from "@servenup/shared/utils/localize";

/**
 * Every album's covers and layout the portfolio shows, from ALBUMLAYOUTS.json. Like
 * ALLPHOTOS.local.json, ALBUMLAYOUTS.local.json is git-ignored and only there locally, and wins
 * when it is.
 */
export const albumLayouts: AlbumLayout[] = (
  localFile(
    import.meta.glob<unknown[]>("@servenup/photo-data/album-layouts/ALBUMLAYOUTS.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedLayouts as unknown[])
).filter(isAlbumLayout);
