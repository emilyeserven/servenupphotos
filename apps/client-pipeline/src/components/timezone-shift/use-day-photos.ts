import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { photosInFlightQuery, publishedPhotosQuery } from "#queries/photos";
import { useLocalEditsStore } from "#stores/local-edits";
import { comparePhotos } from "#utils/compare-groups";
import { type DayPhoto, datedPhotos } from "#utils/timezone-shift-plan";

/**
 * Every photo with a date, from Photos in Flight and the Gallery with their local edits made.
 * `pending` is true until both photo lists are read.
 */
export function useDatedPhotos(): {
  photos: DayPhoto[];
  pending: boolean;
} {
  const published = useQuery(publishedPhotosQuery);
  const inFlight = useQuery(photosInFlightQuery);
  const edits = useLocalEditsStore((s) => s.edits);
  const photos = useMemo(
    () => datedPhotos(comparePhotos(published.data, inFlight.data, edits)),
    [published.data, inFlight.data, edits],
  );
  return { photos, pending: published.isPending || inFlight.isPending };
}
