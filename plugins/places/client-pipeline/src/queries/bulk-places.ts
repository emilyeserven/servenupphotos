import { mutationOptions } from "@tanstack/react-query";
import type { BulkTagPhoto } from "@servenup/client-pipeline/src/queries/bulk-tags";
import { locationChanges } from "@servenup/client-pipeline/src/queries/data";
import { post } from "@servenup/client-pipeline/src/queries/request";
import type { PendingSave } from "@servenup/client-pipeline/src/queries/scan-changes";
import type { PhotoPlace, Place } from "@servenup/shared/utils/place-entries";

/** Up to the chosen number of related photos without places: one, then the ones most like it. */
export interface BulkPlacePick {
  branch: string;
  pullRequest: { number: number; url: string } | null;
  /** How many photo files there are. */
  photoFiles: number;
  /** How many photo files have no places, not counting the ones an LLM found no place for. */
  unplaced: number;
  /** How many photo files without places were left out because an LLM found no place for them. */
  noPlaceFound: number;
  photos: BulkTagPhoto[];
}

/** The places to give one photo, and the city and country to write in where it shows none. */
export interface BulkPlacesPhoto {
  path: string;
  /** The photo's places, the most specific first. */
  places: PhotoPlace[];
  customCity?: string;
  customCountry?: string;
}

/** What Bulk Places saves once reviewed: the new places to make and the places each photo gets. */
export interface BulkPlaces {
  newPlaces: Place[];
  photos: BulkPlacesPhoto[];
}

interface BulkPlacesResult extends PendingSave {
  /** How many places were made. */
  newPlaces: number;
  /** How many photo files got places. */
  photos: number;
}

/**
 * Picks up to `count` related photos without places (1 to 50), leaving out the ones already shown
 * and the ones an LLM found no place for (`noPlaceFound`, their paths).
 */
export const pickBulkPlacePhotosMutation = mutationOptions({
  mutationKey: ["places", "bulk-places", "pick"],
  mutationFn: (body: { skip: string[]; count: number; noPlaceFound: string[] }) =>
    post<BulkPlacePick>("/api/places/bulk-places/pick", body),
});

/** Makes the new places and gives each photo its places, as changes waiting for Commit. */
export const applyBulkPlacesMutation = mutationOptions({
  mutationKey: ["places", "bulk-places", "apply"],
  meta: { saves: true, changes: (result) => locationChanges(result as BulkPlacesResult) },
  mutationFn: (bulk: BulkPlaces) => post<BulkPlacesResult>("/api/places/bulk-places", bulk),
});

/** The photos a pasted answer names, found among every photo, and the names that aren't any photo's. */
interface PhotosByName {
  photos: BulkTagPhoto[];
  /** The names that aren't any photo file's, as the answer gave them. */
  unknown: string[];
}

/**
 * Finds the photos an LLM's answer names by their JSON file's name without `.json`, among every
 * photo, so Bulk Places can apply an answer to photos it didn't pick. It only reads.
 */
export const findPhotosByNameMutation = mutationOptions({
  mutationKey: ["places", "photos-by-name"],
  mutationFn: (names: string[]) => post<PhotosByName>("/api/places/photos-by-name", { names }),
});
