import committedGroups from "@servenup/photo-data/metadata-groups/METADATAGROUPS.json";
import { localFile } from "@servenup/shared/utils/localize";
import type { MetaGroup } from "@servenup/shared/utils/metadata-groups";

/**
 * Every metadata group the portfolio's Grid filters and Numbers show, from METADATAGROUPS.json.
 * Like ALLPHOTOS.local.json, METADATAGROUPS.local.json is git-ignored and only there locally, and
 * wins when it is.
 */
export const groups: MetaGroup[] =
  localFile(
    import.meta.glob<MetaGroup[]>(
      "@servenup/photo-data/metadata-groups/METADATAGROUPS.local.json",
      {
        eager: true,
        import: "default",
      },
    ),
  ) ?? (committedGroups as MetaGroup[]);
