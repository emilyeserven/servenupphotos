import type { ReactNode } from "react";
import { META_FIELDS, type MetaFieldInfo, type MetaGroupFile, metaGroups } from "#queries/groups";
import { fieldValues, type MetaValueCount } from "#routes/metadata-groups/-utils/meta-values";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { shownPhotos } from "@servenup/client-pipeline/src/utils/place-seeds";
import type { MetaField } from "@servenup/shared/utils/metadata-groups";

// One field's metadata groups for the Metadata Groups plugin's Storybook stories
// (docs/storybook.md), read from the sample METADATAGROUPS.json like the page reads them.

/** What the stories get: the field, its groups, every value the photos have, and a group by ID. */
interface StoryMetaField {
  info: MetaFieldInfo;
  groups: MetaGroupFile[];
  values: MetaValueCount[];
  group: (id: string) => MetaGroupFile;
}

/** Draws `children` with one field's groups and values, once the combined lists are read. */
export function StoryMetaFieldData({
  field,
  children,
}: {
  field: MetaField;
  children: (meta: StoryMetaField) => ReactNode;
}) {
  const { data } = useCombinedData();
  if (!data) return null;
  const info = META_FIELDS.find((f) => f.field === field)!;
  const groups = metaGroups(data).filter((g) => g.field === field);
  const values = fieldValues(shownPhotos(data), groups, field);
  const group = (id: string) => groups.find((g) => g.id === id) ?? groups[0]!;
  return children({ info, groups, values, group });
}
