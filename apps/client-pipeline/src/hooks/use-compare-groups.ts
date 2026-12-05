import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { photosInFlightQuery, publishedPhotosQuery } from "#queries/photos";
import { useLocalEditsStore } from "#stores/local-edits";
import { comparePhotos } from "#utils/compare-groups";

/** The error messages of the reads that failed. */
function readProblems(...errors: (Error | null)[]): string[] {
  return errors.filter((error) => error !== null).map((error) => error.message);
}

/**
 * Every photo from the Gallery and Photos in Flight, with their local edits, as Quality Check,
 * Re-Edit, the Dashboard's Drafts and the Compare plugin's groups read them. `pending` is true
 * until both have been read once.
 */
export function useCompareGroups() {
  const published = useQuery(publishedPhotosQuery);
  const inFlight = useQuery(photosInFlightQuery);
  const edits = useLocalEditsStore((s) => s.edits);
  const photos = useMemo(
    () => comparePhotos(published.data, inFlight.data, edits),
    [published.data, inFlight.data, edits],
  );
  return {
    photos,
    pending: published.isPending || inFlight.isPending,
    problems: readProblems(published.error, inFlight.error),
  };
}

/** What `useCompareGroups` reads: every photo, whether they're still being read, and what failed. */
export type CompareRead = ReturnType<typeof useCompareGroups>;
