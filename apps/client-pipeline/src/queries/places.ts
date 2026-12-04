import { mutationOptions, type QueryClient, queryOptions } from "@tanstack/react-query";
import type { InFlightPullRequest } from "#queries/photos";
import { put, requestJson } from "#queries/request";
import type { FileChange } from "#utils/optimistic";
import type { Localization, Place } from "@servenup/shared/utils/place-entries";

/** One place or localization file, as read; `data` is missing when it couldn't be. */
interface EntryFile<T> {
  path: string;
  data?: T;
  error?: string;
}

/** Every place and localization file at the photo data pull request's head, or on the base branch. */
export interface PlacesResponse {
  repo: string;
  folder: string;
  /** Where the files were read. */
  branch: string;
  pullRequest: InFlightPullRequest | null;
  places: EntryFile<Place>[];
  localizations: EntryFile<Localization>[];
}

export const placesQuery = queryOptions({
  queryKey: ["places"],
  queryFn: () => requestJson<PlacesResponse>("/api/places"),
  retry: false,
});

/** The places and localizations that could be read, without their files. */
export function readEntries<T>(files: EntryFile<T>[] | undefined): T[] {
  return (files ?? []).flatMap((file) => (file.data ? [file.data] : []));
}

/** What saving a place or localization did; nothing is saved when it already had that content. */
export interface EntryResult<T> {
  path: string;
  /** The file as saved. */
  data: T;
  /** The file before, or null when it's new. */
  before: T | null;
  changed: boolean;
  pullRequestUrl?: string;
  pullRequestNumber?: number;
}

type EntryKind = "places" | "localizations";

/** The change a save made, for the combined lists; a new file has no `before`. */
function entryChange<T>(kind: EntryKind, result: EntryResult<T>): FileChange[] {
  const { path, data, before } = result;
  return [before === null ? { kind, path, after: data } : { kind, path, before, after: data }];
}

/**
 * Saves a place or localization, new or changed, as a change waiting for Commit. Saves made while
 * one runs are queued and run in order.
 */
function saveEntryMutation<T extends { id: string }>(kind: EntryKind) {
  return mutationOptions({
    mutationKey: [kind, "save"],
    // Each save checks the others' names and parents, so saves wait their turn rather than racing.
    scope: { id: "photo-data-entries" },
    meta: {
      saves: (result) => (result as EntryResult<T>).changed,
      changes: (result) => entryChange(kind, result as EntryResult<T>),
    },
    mutationFn: (entry: T) =>
      put<EntryResult<T>>(`/api/${kind}/${encodeURIComponent(entry.id)}`, entry),
  });
}

export const savePlaceMutation = saveEntryMutation<Place>("places");
export const saveLocalizationMutation = saveEntryMutation<Localization>("localizations");

/** The read with entry as the file at path, in place of what was there. */
function withEntry<T>(
  read: PlacesResponse,
  kind: EntryKind,
  path: string,
  entry: T,
): PlacesResponse {
  const files = read[kind] as EntryFile<T>[];
  const others = files.filter((file) => file.path !== path);
  return { ...read, [kind]: [...others, { path, data: entry }] };
}

/** Puts a saved place or localization into the cached read, so lists show it without reading again. */
export function cacheSavedEntry<T>(
  queryClient: QueryClient,
  kind: EntryKind,
  result: EntryResult<T>,
) {
  queryClient.setQueryData(
    placesQuery.queryKey,
    (read) => read && withEntry(read, kind, result.path, result.data),
  );
}

/**
 * A save's callbacks that put the place or localization into the cached read as soon as it's
 * queued, so lists show it at once; then what the save wrote once it's done, or a fresh read if it
 * fails.
 */
export function optimisticEntry<T extends { id: string }>(
  queryClient: QueryClient,
  kind: EntryKind,
) {
  return {
    onMutate: async (entry: T) => {
      await queryClient.cancelQueries({ queryKey: placesQuery.queryKey });
      queryClient.setQueryData(
        placesQuery.queryKey,
        (read) => read && withEntry(read, kind, `${read.folder}/${kind}/${entry.id}.json`, entry),
      );
    },
    onSuccess: (result: EntryResult<T>) => cacheSavedEntry(queryClient, kind, result),
    onError: () => queryClient.invalidateQueries({ queryKey: placesQuery.queryKey }),
  };
}
