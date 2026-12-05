import { useMemo } from "react";
import { marksById } from "#queries/compare";
import { compareGroups, markedPhotos } from "#utils/groups";
import { useCompareGroups } from "@servenup/client-pipeline/src/hooks/use-compare-groups";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

/**
 * Every photo that can be compared, from the Gallery and Photos in Flight with their local edits
 * and their compare marks merged in (`markedPhotos`), and the compare groups they're in.
 * `pending` is true until both have been read once.
 */
export function useGroups() {
  const read = useCompareGroups();
  const { data } = useCombinedData();
  const marks = marksById(data);
  const photos = useMemo(() => markedPhotos(read.photos, marks), [read.photos, marks]);
  const groups = useMemo(() => compareGroups(photos), [photos]);
  return { ...read, photos, groups };
}

/** What `useGroups` reads: the photos with their marks, the groups, and how the reads went. */
export type GroupsRead = ReturnType<typeof useGroups>;
