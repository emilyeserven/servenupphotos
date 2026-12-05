import type { MetaGroupFile } from "#queries/groups";
import {
  hasValue,
  type MetaValueCount,
  valueKey,
} from "#routes/metadata-groups/-utils/meta-values";

/** A group in the list, with how far it's nested. */
export interface MetaGroupRow {
  group: MetaGroupFile;
  /** 0 for a group not in another. */
  depth: number;
}

/** Sorts groups by their saved order, then by name. */
function byOrder(a: MetaGroupFile, b: MetaGroupFile): number {
  return (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name, "en");
}

/** The groups directly in parent ("" for the top level), in order. */
export function childrenOf(groups: MetaGroupFile[], parent: string): MetaGroupFile[] {
  return groups.filter((group) => (group.parent ?? "") === parent).toSorted(byOrder);
}

/**
 * The groups to save to move the group with id one place up (-1) or down (1) among siblings, in
 * order: every sibling numbered by its new place, keeping only the ones whose order changes.
 */
export function movedGroups(siblings: MetaGroupFile[], id: string, by: -1 | 1): MetaGroupFile[] {
  const from = siblings.findIndex((group) => group.id === id);
  const to = from + by;
  if (from === -1 || to < 0 || to >= siblings.length) return [];
  const moved = siblings.toSpliced(from, 1).toSpliced(to, 0, siblings[from]!);
  return moved
    .map((group, order) => ({ ...group, order }))
    .filter((group, i) => group.order !== (moved[i]!.order ?? 0));
}

/** Whether group's parent is one of groups; one whose parent is gone is listed at the top. */
function hasKnownParent(groups: MetaGroupFile[], group: MetaGroupFile): boolean {
  return Boolean(group.parent) && groups.some((g) => g.id === group.parent);
}

function addRows(
  groups: MetaGroupFile[],
  group: MetaGroupFile,
  depth: number,
  rows: MetaGroupRow[],
) {
  rows.push({ group, depth });
  for (const child of childrenOf(groups, group.id)) addRows(groups, child, depth + 1, rows);
}

/** The groups as a tree: each top-level group in order, with the groups in it under it. */
export function groupTree(groups: MetaGroupFile[]): MetaGroupRow[] {
  const rows: MetaGroupRow[] = [];
  const top = groups.filter((group) => !hasKnownParent(groups, group)).toSorted(byOrder);
  for (const group of top) addRows(groups, group, 0, rows);
  return rows;
}

/** The IDs of the group and every group in it, however deep. */
export function withDescendants(groups: MetaGroupFile[], id: string): Set<string> {
  const ids = new Set([id]);
  for (const row of groupTree(groups)) {
    if (row.group.parent && ids.has(row.group.parent)) ids.add(row.group.id);
  }
  return ids;
}

/** How many photos have a value of the group or of a group in it. */
export function groupPhotoCount(
  values: MetaValueCount[],
  groups: MetaGroupFile[],
  group: MetaGroupFile,
): number {
  const ids = withDescendants(groups, group.id);
  const inside = groups.filter((g) => ids.has(g.id));
  return values
    .filter((v) => inside.some((g) => hasValue(g, v.value)))
    .reduce((sum, v) => sum + v.count, 0);
}

/**
 * The names of the other groups in parent that list the value with key as one of their values. A
 * top-level group (parent "") gets none: groups in separate trees, such as Brands and Types, are
 * meant to overlap.
 */
export function otherGroupNames(
  groups: MetaGroupFile[],
  id: string | undefined,
  parent: string,
  key: string,
): string[] {
  if (!parent) return [];
  return groups
    .filter((group) => group.id !== id && group.parent === parent)
    .filter((group) => group.values.some((v) => valueKey(v) === key))
    .map((group) => group.name);
}

/** Whether the group says which values it has, with a range or a list, rather than only holding groups. */
function hasOwnValues(group: MetaGroupFile): boolean {
  return Boolean(group.range) || group.values.length > 0;
}

/** The values the photos have that parent covers: its own, or every one when it only holds groups. */
function scopeOf(values: MetaValueCount[], parent: MetaGroupFile | undefined): MetaValueCount[] {
  const had = values.filter((v) => v.count > 0);
  return parent && hasOwnValues(parent) ? had.filter((v) => hasValue(parent, v.value)) : had;
}

/** The groups under parent at any depth, or every group when there's no parent. */
function groupsUnder(groups: MetaGroupFile[], parent: MetaGroupFile | undefined): MetaGroupFile[] {
  if (!parent) return groups;
  const ids = withDescendants(groups, parent.id);
  return groups.filter((g) => g.id !== parent.id && ids.has(g.id));
}

/**
 * The values the photos have that no group covers: for a parent, the ones in it that none of its
 * subgroups (however deep) has; with no parent, the ones no group has at all.
 */
export function uncoveredValues(
  values: MetaValueCount[],
  groups: MetaGroupFile[],
  parent?: MetaGroupFile,
): MetaValueCount[] {
  const under = groupsUnder(groups, parent);
  return scopeOf(values, parent).filter((v) => !under.some((g) => hasValue(g, v.value)));
}
