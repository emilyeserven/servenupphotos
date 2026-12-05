import { META_FIELDS, type MetaGroupFile, metaGroups } from "#queries/groups";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import type { TakenName } from "@servenup/client-pipeline/src/utils/taken-names";
import type { MetaGroup as SharedGroup } from "@servenup/shared/utils/metadata-groups";

/** The groups as the Grid's filters read them, with "" for a top-level group's parent. */
export function sharedGroups(groups: MetaGroupFile[]): SharedGroup[] {
  return groups.map((group) => ({ ...group, parent: group.parent ?? "" }));
}

/** Each group's name, with its field as the tag prompt names it, such as "focal length". */
export function groupNames(groups: MetaGroupFile[]): TakenName[] {
  return groups.map((group) => ({
    name: group.name,
    label: META_FIELDS.find((info) => info.field === group.field)?.one ?? group.field,
    reason: "a metadata group has that name",
  }));
}

/** The same answer for the same data, since the pipeline's hooks ask on every render. */
function cachedByData<T>(make: (groups: MetaGroupFile[]) => T) {
  const cache = new WeakMap<CombinedData, T>();
  return (data: CombinedData | undefined): T => {
    if (!data) return make([]);
    const known = cache.get(data);
    if (known !== undefined) return known;
    const made = make(metaGroups(data));
    cache.set(data, made);
    return made;
  };
}

/** The metadata groups as the next Commit will have them, for the Gallery's Grid filters. */
export const metaGroupsFor = cachedByData(sharedGroups);

/** The metadata group names as the next Commit will have them, for the tag and album prompts. */
export const takenNamesFor = cachedByData(groupNames);
