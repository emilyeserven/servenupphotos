import { useMutation } from "@tanstack/react-query";
import {
  originalFileFor,
  removeOriginalMutation,
  saveOriginalMutation,
} from "#queries/raw-vs-edited";
import {
  type OriginalCrop,
  type OriginalEntry,
  originalOfFile,
  originalUploadName,
  pixelatedOriginal,
  savedFaces,
  uploadedOriginal,
} from "#utils/unedited-original";
import {
  type PhotoJson,
  photoFile,
} from "@servenup/client-pipeline/src/components/edit-in-flight/photo-json";
import { newSize } from "@servenup/client-pipeline/src/components/edit-in-flight/replace-image";
import type { PixelateSave } from "@servenup/client-pipeline/src/components/face-pixelation/use-pixelate-save";
import { exifMutation, type SanitizedExif } from "@servenup/client-pipeline/src/queries/exif";
import { renamePhoto, uploadMutation } from "@servenup/client-pipeline/src/queries/upload";
import { regenerateVersionsMutation } from "@servenup/client-pipeline/src/queries/versions";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import type { FaceBox } from "@servenup/client-pipeline/src/utils/face-boxes";

/** The chosen JPEG and its size, once its EXIF has been read. */
function chosenOriginal(photo: File | undefined, sanitized: SanitizedExif | null | undefined) {
  const size = newSize(sanitized);
  if (!photo || !size) throw new Error("Choose the unedited original's JPEG first.");
  return { photo, size };
}

/** The saved original, or an error saying there's none to change. */
function existing(original: OriginalEntry | null): OriginalEntry {
  if (!original) throw new Error("This photo has no unedited original.");
  return original;
}

/** Saves the photo's original file with entry, or removes the file when that's null. */
type SaveOriginal = (entry: OriginalEntry | null) => Promise<unknown>;

/** Reading the chosen original's size, then uploading it with its versions and saving it. */
function useAddOriginal(saved: PhotoJson, save: SaveOriginal) {
  const read = useMutation(exifMutation);
  const upload = useMutation(uploadMutation);
  const add = useMutation({
    mutationFn: async () => {
      const chosen = chosenOriginal(read.variables, read.data?.sanitized);
      const uploaded = await upload.mutateAsync({
        photo: renamePhoto(chosen.photo, originalUploadName(photoFile(saved))),
        // Uploading the same original again, or one named like another photo, is fine.
        keepSameName: true,
      });
      return save(uploadedOriginal(uploaded, chosen.photo.name, chosen.size));
    },
    onSuccess: () => read.reset(),
  });
  return { read, add };
}

/**
 * Remaking the original's versions with the areas being edited, then saving them with the photo's
 * own areas as matched, as the face editor saves.
 */
function usePixelateOriginal(
  saved: PhotoJson,
  original: OriginalEntry | null,
  save: SaveOriginal,
): PixelateSave {
  const regenerate = useMutation(regenerateVersionsMutation);
  const mutation = useMutation({
    mutationFn: async (faces: FaceBox[]) => {
      const entry = existing(original);
      await regenerate.mutateAsync({ key: String(entry.images.key ?? ""), faces });
      const mark = Date.now().toString(36);
      await save(pixelatedOriginal(entry, faces, savedFaces(saved), mark));
    },
  });
  return { mutation, remadeOnly: mutation.isError && regenerate.isSuccess };
}

/** Saving or removing the photo's original file, by the photo's ID. */
function useSaveOriginal(id: number): SaveOriginal {
  const saveFile = useMutation(saveOriginalMutation);
  const removeFile = useMutation(removeOriginalMutation);
  return (entry) =>
    entry ? saveFile.mutateAsync({ id, original: entry }) : removeFile.mutateAsync(id);
}

/**
 * A saved photo's unedited original: uploading one (or another in its place) to R2 with its resized
 * versions, the part of it the edit shows, pixelating faces on its versions, showing it on the
 * portfolio or not, and taking it off the photo. Each saves the photo's original file,
 * `raw-vs-edited/<photo ID>.json`, as a change waiting for Commit; the combined data store picks
 * the change up, so the cards show it at once.
 */
export function useUneditedOriginal(id: number, saved: PhotoJson) {
  const combined = useCombinedData();
  const original = originalOfFile(originalFileFor(combined.data, id));
  const save = useSaveOriginal(id);
  const { read, add } = useAddOriginal(saved, save);
  const pixelate = usePixelateOriginal(saved, original, save);
  const change = useMutation({
    mutationFn: (next: (entry: OriginalEntry) => OriginalEntry | null) =>
      save(next(existing(original))),
  });
  const pending = [read, add, change, pixelate.mutation].some((m) => m.isPending);

  return {
    /** The original as its file saves it, or null when the photo has none. */
    original,
    /** Reading the chosen JPEG's EXIF, for its size, with the file as its variables. */
    read,
    /** Reads photo, the chosen original. */
    choose: (photo: File) => {
      add.reset();
      read.mutate(photo);
    },
    /** Uploading the chosen original and saving it on the photo. */
    add,
    /** Saving a change to the saved original: showing it, its crop, or taking it off. */
    change,
    /** Remaking the original's versions with the areas being edited, and saving them. */
    pixelate,
    /** Shows the original on the portfolio, or stops. */
    setShown: (shown: boolean) => change.mutate((entry) => ({ ...entry, showOnPortfolio: shown })),
    /** Saves the part of the original the edit shows. */
    setCrop: (crop: OriginalCrop) => change.mutate((entry) => ({ ...entry, crop })),
    /** Takes the original off the photo; its files stay in R2. */
    remove: () => change.mutate(() => null),
    /** Whether anything is being read, uploaded or saved, so nothing else can start. */
    busy: pending,
  };
}

/** The original's state and actions, from `useUneditedOriginal`. */
export type UneditedOriginal = ReturnType<typeof useUneditedOriginal>;
