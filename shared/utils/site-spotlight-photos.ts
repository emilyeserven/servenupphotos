import { localFile } from "#utils/localize";
import type { PhotoKeyEntry } from "#utils/photo-keys";

/**
 * Each photo's spotlight focus points, one entry per photo with any, from the Site Spotlight
 * plugin's `site-spotlight/SITESPOTLIGHT.json` (`plugins/site-spotlight/docs/README.md`), or its
 * local copy, which `pnpm photos:local` makes and git ignores, when it's there. `all-photos.ts` gives
 * each photo its `spotlight` from here. Both are read with a glob, which doesn't fail when the
 * file is missing, so every photo uses its middle when the plugin's data was deleted.
 */
export const photoSpotlights: PhotoKeyEntry[] =
  localFile(
    import.meta.glob<PhotoKeyEntry[]>(
      "@servenup/photo-data/site-spotlight/SITESPOTLIGHT.local.json",
      { eager: true, import: "default" },
    ),
  ) ??
  Object.values(
    import.meta.glob<PhotoKeyEntry[]>("@servenup/photo-data/site-spotlight/SITESPOTLIGHT.json", {
      eager: true,
      import: "default",
    }),
  )[0] ??
  [];
