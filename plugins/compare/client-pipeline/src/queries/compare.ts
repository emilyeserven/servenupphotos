import { mutationOptions } from "@tanstack/react-query";
import {
  type CompareMark,
  type GroupsChange,
  isGroupFile,
  marksFromGroups,
} from "#utils/group-files";
import { settingEntries } from "@servenup/client-pipeline/src/queries/data-files";
import {
  type PerceptualHashesResult,
  fillPerceptualHashes,
} from "@servenup/client-pipeline/src/queries/perceptual-hashes";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { post, put } from "@servenup/client-pipeline/src/queries/request";
import {
  changesByKind,
  type PendingSave,
  photoChanges,
} from "@servenup/client-pipeline/src/queries/scan-changes";

/** Every compare group file, as the next Commit will have them: COMPARE.json with the changes since. */
export const groupFiles = settingEntries("compare", isGroupFile);

/** Each photo data snapshot's marks by photo ID, so every page reads the same map. */
const marksCache = new WeakMap<CombinedData, Map<number, CompareMark>>();
const NO_MARKS: ReadonlyMap<number, CompareMark> = new Map();

/** Each photo's compare marks by photo ID, read from the group files as the next Commit will have them. */
export function marksById(data: CombinedData | undefined): ReadonlyMap<number, CompareMark> {
  if (!data) return NO_MARKS;
  let marks = marksCache.get(data);
  if (!marks) {
    marks = marksFromGroups(groupFiles(data));
    marksCache.set(data, marks);
  }
  return marks;
}

/** Each photo data snapshot's unselected photos, so the host reads the same set every render. */
const hiddenCache = new WeakMap<CombinedData, ReadonlySet<number>>();
const NONE_HIDDEN: ReadonlySet<number> = new Set();

/**
 * The IDs of the unselected photos, which Commit leaves out of ALLPHOTOS.json since their images
 * may be gone: the manifest's `hiddenPhotos`, so the host's drafts lists and prompts leave them out.
 */
export function unselectedIds(data: CombinedData | undefined): ReadonlySet<number> {
  if (!data) return NONE_HIDDEN;
  let ids = hiddenCache.get(data);
  if (!ids) {
    ids = new Set(
      [...marksById(data).values()].filter((mark) => mark.unselected).map((mark) => mark.id),
    );
    hiddenCache.set(data, ids);
  }
  return ids;
}

/**
 * Saves compare group files, each whole, and removes the ones `removed` names, all as one change
 * waiting for Commit. Saves run one after another, so a quick second change starts from the first.
 */
export const saveGroupsMutation = mutationOptions({
  mutationKey: ["compare", "groups"],
  scope: { id: "compare-groups" },
  meta: { saves: true, changes: (result) => changesByKind(result as PendingSave) },
  mutationFn: (change: GroupsChange) => put<PendingSave>("/api/compare/groups", change),
});

/** A compare group photos that look nearly the same were put in. */
export interface NearDuplicates {
  /** The compare group's ID. */
  id: string;
  /** The compare group's name. */
  group: string;
  /** The IDs of the photos in it that look alike: for a save, the ones the saved photo looks like. */
  photos: number[];
}

/** What the plugin's near duplicates route saved: the groups it put photos in. */
interface GroupedNearDuplicates extends Partial<PendingSave> {
  /** How many photos were looked through. */
  photos: number;
  /** The compare groups near duplicates were put in, with the photos each has now. */
  groups: NearDuplicates[];
}

/** What Find near duplicates saved, waiting for Commit: the perceptual hashes, then the groups. */
export interface NearDuplicatesResult {
  hashes: PerceptualHashesResult;
  grouped: GroupedNearDuplicates;
}

/** Every change Find near duplicates saved: the photo files given a hash, then the compare groups. */
function nearDuplicateChanges(result: NearDuplicatesResult) {
  const { grouped } = result;
  return [
    ...photoChanges(result.hashes),
    ...changesByKind({ branch: grouped.branch ?? "", changes: grouped.changes ?? [] }),
  ];
}

/**
 * Find near duplicates: gives every photo without a perceptual hash one (the host's
 * `fillPerceptualHashes`), then puts each set of photos that look nearly the same in a compare
 * group, as changes waiting for Commit.
 */
export const findNearDuplicatesMutation = mutationOptions({
  mutationKey: ["compare", "near-duplicates"],
  meta: { saves: true, changes: (result) => nearDuplicateChanges(result as NearDuplicatesResult) },
  mutationFn: async (): Promise<NearDuplicatesResult> => {
    const hashes = await fillPerceptualHashes();
    const grouped = await post<GroupedNearDuplicates>("/api/compare/near-duplicates", {});
    return { hashes, grouped };
  },
});
