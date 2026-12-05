import type { Unselected, UnselectedImages } from "#utils/unselected";

/**
 * One compare group's file (`compare/<group ID>.json`), which Commit combines into COMPARE.json: the
 * photos being weighed in it, the ones picked as winners, and the photos that lost in it, all by
 * photo ID, so the photo files never name their group.
 */
export interface CompareGroupFile {
  /** The group's own ID, which is also the file's name; it stays when the group is renamed. */
  id: string;
  /** The group's name, as the Compare page shows it. */
  name: string;
  /** The IDs of the photos being compared in it. A photo is in at most one group's photos. */
  photos: number[];
  /** The IDs of its photos picked to post. */
  winners: number[];
  /** The photos that lost in it, each kept off the portfolio until it's moved back. */
  unselected: UnselectedEntry[];
}

/** A photo that lost in a compare group, as its group's file lists it. */
export interface UnselectedEntry {
  /** The photo's ID. */
  id: number;
  /** Why it wasn't chosen, in the user's words; "" when no reason is given yet. */
  reason: string;
  /** The IDs of the photos chosen over it. */
  winners: number[];
  /** The day it was set aside, as YYYY-MM-DD. */
  date: string;
  /** What's left of it in R2. */
  images: UnselectedImages;
}

/** Whether value reads as a group file: an ID, a name and its three lists. */
export function isGroupFile(value: unknown): value is CompareGroupFile {
  const file = value as Partial<CompareGroupFile> | null;
  const lists = [file?.photos, file?.winners, file?.unselected];
  return (
    typeof file?.id === "string" && typeof file.name === "string" && lists.every(Array.isArray)
  );
}

/**
 * One photo's compare marks, read from the group files: the name of the group it's being compared
 * in, whether it's one of that group's winners, and its Unselected Photos mark once it lost.
 */
export interface CompareMark {
  /** The photo's ID. */
  id: number;
  /** The name of the compare group it's in, or null for none. */
  group: string | null;
  /** Whether it's one of its group's winners. */
  winner: boolean;
  /** Why it wasn't chosen, or null while it hasn't lost. */
  unselected: Unselected | null;
}

/**
 * The group file that holds the photos moved to Unselected Photos without their images, which lost
 * in no group: their marks name no group (`group: ""`).
 */
export const WITHOUT_IMAGES = { id: "moved-without-images", name: "Moved without their images" };

/** The photo's marks before any group names it. */
function noMark(id: number): CompareMark {
  return { id, group: null, winner: false, unselected: null };
}

/** Each photo's compare marks by photo ID, from the group files. A photo no group names has none. */
export function marksFromGroups(files: CompareGroupFile[]): Map<number, CompareMark> {
  const marks = new Map<number, CompareMark>();
  const markOf = (id: number) => marks.get(id) ?? noMark(id);
  for (const file of files) {
    for (const id of file.photos) {
      marks.set(id, { ...markOf(id), group: file.name, winner: file.winners.includes(id) });
    }
    const group = file.id === WITHOUT_IMAGES.id ? "" : file.name;
    for (const { id, ...lost } of file.unselected) {
      marks.set(id, { ...markOf(id), unselected: { ...lost, group } });
    }
  }
  return marks;
}

/** What saving changed marks does to the group files: the files to save whole, and the IDs of the ones left empty. */
export interface GroupsChange {
  groups: CompareGroupFile[];
  removed: string[];
}

/**
 * An ID for a new group called name that none of taken has: its name in lowercase words joined by
 * hyphens, with -2, -3 and so on added when that's taken, as the backend's `newID` makes them.
 */
export function newGroupId(name: string, taken: ReadonlySet<string>): string {
  const trim = (text: string) => text.replaceAll(/^-+|-+$/g, "");
  const base =
    trim(trim(name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")).slice(0, 96)) || "group";
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}

/** The group files with every photo in ids taken out of all their lists. */
function withoutPhotos(files: CompareGroupFile[], ids: ReadonlySet<number>): CompareGroupFile[] {
  return files.map((file) => ({
    ...file,
    photos: file.photos.filter((id) => !ids.has(id)),
    winners: file.winners.filter((id) => !ids.has(id)),
    unselected: file.unselected.filter((lost) => !ids.has(lost.id)),
  }));
}

/** The group file in files with the ID, or else the one called name, made and added when there's neither. */
function groupFile(files: CompareGroupFile[], name: string, id?: string): CompareGroupFile {
  const found = files.find((file) => (id ? file.id === id : file.name === name));
  if (found) return found;
  const made: CompareGroupFile = {
    id: id ?? newGroupId(name, new Set(files.map((file) => file.id))),
    name,
    photos: [],
    winners: [],
    unselected: [],
  };
  files.push(made);
  return made;
}

/** Puts one photo's marks in the group files, making any group they name that has no file. */
function place(mark: CompareMark, files: CompareGroupFile[]) {
  if (mark.group) {
    const file = groupFile(files, mark.group);
    file.photos.push(mark.id);
    if (mark.winner) file.winners.push(mark.id);
  }
  if (mark.unselected) {
    const { group, ...lost } = mark.unselected;
    const file = group
      ? groupFile(files, group)
      : groupFile(files, WITHOUT_IMAGES.name, WITHOUT_IMAGES.id);
    file.unselected.push({ id: mark.id, ...lost });
  }
}

/**
 * The group files to save and remove so each photo in marks has those marks: it's taken out of
 * every group, then put in the one each mark names, made when there's none. Groups left with no
 * photos are removed, and groups that didn't change are left out.
 */
export function applyMarks(files: CompareGroupFile[], marks: CompareMark[]): GroupsChange {
  const before = new Map(files.map((file) => [file.id, JSON.stringify(file)]));
  const after = withoutPhotos(files, new Set(marks.map((mark) => mark.id)));
  for (const mark of marks) place(mark, after);
  const isEmpty = (file: CompareGroupFile) => file.photos.length + file.unselected.length === 0;
  return {
    groups: after.filter((file) => !isEmpty(file) && before.get(file.id) !== JSON.stringify(file)),
    removed: after.filter((file) => isEmpty(file) && before.has(file.id)).map((file) => file.id),
  };
}
