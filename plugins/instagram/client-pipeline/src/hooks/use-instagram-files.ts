import { useMutation } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  type InstagramPhotoFile,
  instagramPhotoFiles,
  saveInstagramPhotosMutation,
} from "#queries/instagram";
import { type FilesById, daysById, filesById } from "#utils/instagram-files";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

/**
 * Every photo's Instagram file by photo ID: `current` as the next Commit will have them, with the
 * changes waiting for Commit, and `committed` as the photo data pull request last had them, so a
 * day moved since shows as moved.
 */
export function useInstagramFiles(): { current: FilesById; committed: FilesById } {
  const { data, synced } = useCombinedData();
  return useMemo(
    () => ({
      current: filesById(instagramPhotoFiles(data)),
      committed: filesById(instagramPhotoFiles(synced)),
    }),
    [data, synced],
  );
}

/** Each photo on the Instagram calendar's day, by photo ID, as the next Commit will have them. */
export function useCalendarDays(): ReadonlyMap<number, string> {
  const { data } = useCombinedData();
  return useMemo(() => daysById(instagramPhotoFiles(data)), [data]);
}

/** Saves photos' Instagram files as changes waiting for Commit; nothing is sent for none. */
export function useSaveInstagramPhotos() {
  const { mutate, error } = useMutation(saveInstagramPhotosMutation);
  const save = (files: InstagramPhotoFile[]) => {
    if (files.length > 0) mutate(files);
  };
  return { save, error };
}
