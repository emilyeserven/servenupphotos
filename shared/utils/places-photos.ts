import { localFile } from "#utils/localize";
import type { PhotoKeyEntry } from "#utils/photo-keys";
import committedPhotoPlaces from "@servenup/photo-data/places-photos/PLACESPHOTOS.json";

/**
 * Each photo's places, one entry per photo with places, from the Places plugin's
 * `places-photos/PLACESPHOTOS.json` (`plugins/places/docs/a-photos-places.md`), or its local copy,
 * which `pnpm photos:local` makes and git ignores, when it's there. `all-photos.ts` gives each photo
 * its `places` from here.
 */
export const photoPlaces: PhotoKeyEntry[] =
  localFile(
    import.meta.glob<PhotoKeyEntry[]>(
      "@servenup/photo-data/places-photos/PLACESPHOTOS.local.json",
      {
        eager: true,
        import: "default",
      },
    ),
  ) ?? (committedPhotoPlaces as PhotoKeyEntry[]);
