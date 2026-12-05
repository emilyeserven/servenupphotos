import type { ReactNode } from "react";
import { relatedFileFor, type RelatedFile } from "#queries/related-photos";
import { photosById, savedPhotoId } from "#utils/picks";
import {
  type SavedPhoto,
  useSavedPhotos,
} from "@servenup/client-pipeline/src/components/saved-photo-picker";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

// The saved photos and their related photos for the Related Photos plugin's Storybook stories
// (docs/storybook.md), read from the /api answers and the sample RELATEDPHOTOS.json.

/** What the stories get: the saved photos with IDs, them by ID, and one with its related photos. */
interface StoryRelated {
  photos: SavedPhoto[];
  byId: ReadonlyMap<number, SavedPhoto>;
  photo: SavedPhoto;
  file: RelatedFile | undefined;
}

/** Draws `children` with the saved photos and the first that has related photos, once read. */
export function StoryRelatedData({ children }: { children: (related: StoryRelated) => ReactNode }) {
  const saved = useSavedPhotos();
  const { data } = useCombinedData();
  const related = saved.pending || !data ? undefined : storyRelated(data, saved.photos);
  return related ? children(related) : null;
}

/** The saved photos with IDs and the first that has related photos, or else the first one. */
function storyRelated(data: CombinedData, saved: SavedPhoto[]): StoryRelated | undefined {
  const photos = saved.filter((p) => savedPhotoId(p) !== undefined);
  const fileOf = (p: SavedPhoto) => relatedFileFor(data, savedPhotoId(p));
  const photo = photos.find((p) => fileOf(p)) ?? photos[0];
  return photo && { photos, byId: photosById(photos), photo, file: fileOf(photo) };
}
