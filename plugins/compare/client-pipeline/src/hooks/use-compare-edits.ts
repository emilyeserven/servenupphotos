import { useMutation } from "@tanstack/react-query";
import { groupFiles, marksById, saveGroupsMutation } from "#queries/compare";
import { type CompareMark, applyMarks } from "#utils/group-files";
import { type CompareGroup, losersOf, winnersOf } from "#utils/groups";
import { type Unselected, type UnselectedImages, missingImages, today } from "#utils/unselected";
import type { InFlightFileRead } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import {
  type FieldChange,
  useLocalEditsStore,
} from "@servenup/client-pipeline/src/stores/local-edits";
import type { ComparePhoto } from "@servenup/client-pipeline/src/utils/compare-groups";
import { photoId } from "@servenup/client-pipeline/src/utils/compare-groups";
import { titleOf } from "@servenup/client-pipeline/src/utils/drafts";
import { UNDECIDED } from "@servenup/client-pipeline/src/utils/photo-fields";

/** The photos in the group that aren't winners and have no title, so they can be set aside. */
export function untitledLosers(group: CompareGroup): ComparePhoto[] {
  return losersOf(group).filter((photo) => titleOf(photo.data) === undefined);
}

/** How Finish comparing leaves the photos that didn't win. */
export type LosersChoice =
  /** As they are, with the untitled ones set aside as Undecided when `setAside`. */
  | { kind: "leave"; setAside: boolean }
  /** In Unselected Photos, with why, and what's left of each in R2 by path. */
  | { kind: "unselect"; reason: string; images: Record<string, UnselectedImages> };

/** The ID of the photo file, when its JSON has one; a photo without one can't be marked. */
export function fileId(file: InFlightFileRead): number | undefined {
  const id = (file.data as { id?: unknown } | null | undefined)?.id;
  return typeof id === "number" ? id : undefined;
}

/** A change setting the Undecided mark of the photo, from its data as read. */
function undecided(file: InFlightFileRead): FieldChange {
  return { path: file.path, before: (file.data ?? {}) as Record<string, unknown>, value: true };
}

/** Each loser's Unselected Photos mark, saying why and who won, as finishing the group sets it. */
function unselectedMarks(
  group: CompareGroup,
  reason: string,
  images: Record<string, UnselectedImages>,
): Map<string, Unselected> {
  const winners = winnersOf(group)
    .map(photoId)
    .filter((id) => id !== undefined);
  const date = today();
  return new Map(
    losersOf(group).map((photo) => [
      photo.file.path,
      { reason, winners, group: group.name, date, images: images[photo.file.path] ?? "kept" },
    ]),
  );
}

/**
 * Changes to compare groups, each saved in the group files as a change waiting for Commit: each
 * change sets some photos' marks, and `applyMarks` turns that into the group files to save, and
 * the ones left empty to remove. `error` is the last save's failure, if it failed.
 */
export function useCompareEdits() {
  const save = useMutation(saveGroupsMutation);
  const { data } = useCombinedData();
  const setField = useLocalEditsStore((s) => s.setField);
  const marks = marksById(data);
  /** Saves the group files the change makes, for each of files that has an ID. */
  const change = (
    files: InFlightFileRead[],
    edit: (mark: CompareMark, file: InFlightFileRead) => CompareMark,
  ) => {
    const changed = files.flatMap((file) => {
      const id = fileId(file);
      if (id === undefined) return [];
      const mark = marks.get(id) ?? { id, group: null, winner: false, unselected: null };
      return [edit(mark, file)];
    });
    if (changed.length === 0) return;
    const groups = applyMarks(data ? groupFiles(data) : [], changed);
    if (groups.groups.length + groups.removed.length > 0) save.mutate(groups);
  };
  return {
    /** Puts the files in the group named name, or takes them out of theirs with null. */
    setGroup: (files: InFlightFileRead[], name: string | null) =>
      change(files, (mark) => ({ ...mark, group: name, winner: false })),
    /** Moves the files to the group named name, keeping which are winners, as combining groups does. */
    joinGroup: (files: InFlightFileRead[], name: string) =>
      change(files, (mark) => ({ ...mark, group: name })),
    /** Picks the photo as one of its group's winners, or unpicks it; a group can have several. */
    setWinner: (photo: ComparePhoto, winner: boolean) =>
      change([photo.file], (mark) => ({ ...mark, winner })),
    /** Ends the group, taking every photo out of it and leaving the losers as choice says. */
    finish: (group: CompareGroup, choice: LosersChoice) => {
      if (choice.kind === "leave" && choice.setAside) {
        setField(
          UNDECIDED,
          untitledLosers(group).map((photo) => undecided(photo.file)),
        );
      }
      const lost =
        choice.kind === "unselect"
          ? unselectedMarks(group, choice.reason, choice.images)
          : new Map();
      change(
        group.photos.map((photo) => photo.file),
        (mark, file) => ({
          ...mark,
          group: null,
          winner: false,
          unselected: lost.get(file.path) ?? mark.unselected,
        }),
      );
    },
    /** Sets the photo's Unselected Photos mark, or takes it out of Unselected Photos with null. */
    setUnselected: (photo: ComparePhoto, unselected: Unselected | null) =>
      change([photo.file], (mark) => ({ ...mark, unselected })),
    /**
     * Moves photos whose images are already gone from R2 to Unselected Photos, without a group or
     * winners, such as ones that lost in a compare group before it was finished.
     */
    setAsideMissing: (files: InFlightFileRead[]) =>
      change(files, (mark) => ({
        ...mark,
        group: null,
        winner: false,
        unselected: missingImages(),
      })),
    /** The last save's failure, if it failed. */
    error: save.error,
  };
}
