import type { GearFile } from "@servenup/gear-photos-shared/src/utils/gear-files";
import committedGear from "@servenup/photo-data/gear-photos/GEARPHOTOS.json";
import { localFile } from "@servenup/shared/utils/localize";

/**
 * The gear picture files the portfolio shows, from GEARPHOTOS.json. Like ALLPHOTOS.local.json,
 * GEARPHOTOS.local.json is git-ignored and only there locally, and wins when it is.
 */
export const gearFiles: readonly GearFile[] =
  localFile(
    import.meta.glob<GearFile[]>("@servenup/photo-data/gear-photos/GEARPHOTOS.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedGear as GearFile[]);
