import committedSets from "@servenup/photo-data/photo-sets/PHOTOSETS.json";
import type { PhotoSet } from "@servenup/photo-sets-shared/src/utils/photo-sets";
import { localFile } from "@servenup/shared/utils/localize";

// Like ALLPHOTOS.local.json, PHOTOSETS.local.json is git-ignored and only there locally.
/** Every Photo Set, from PHOTOSETS.json, which the pipeline's Photo Sets page saves. */
export const photoSets: PhotoSet[] =
  localFile(
    import.meta.glob<PhotoSet[]>("@servenup/photo-data/photo-sets/PHOTOSETS.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedSets as PhotoSet[]);
