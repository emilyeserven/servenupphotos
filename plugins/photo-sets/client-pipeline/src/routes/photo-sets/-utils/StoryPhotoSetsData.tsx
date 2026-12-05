import type { ReactNode } from "react";
import { photoSetFiles } from "#queries/photo-sets";
import { DecidedPhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { photoIdOf } from "@servenup/client-pipeline/src/utils/photo-id";
import type { PhotoSet } from "@servenup/photo-sets-shared/src/utils/photo-sets";

// The Photo Sets and photo files for the Photo Sets plugin's Storybook stories
// (docs/storybook.md), read from the sample PHOTOSETS.json and /api answers like the page reads them.

/** What the stories get: every Photo Set, the photo files, and the files by photo ID. */
interface StoryPhotoSets {
  sets: PhotoSet[];
  photos: SocialPhoto[];
  byId: Map<number, SocialPhoto>;
}

/** Draws `children` with the Photo Sets and the decided photo files, once they're read. */
export function StoryPhotoSetsData({
  children,
}: {
  children: (sets: StoryPhotoSets) => ReactNode;
}) {
  const { data } = useCombinedData();
  if (!data) return null;
  const sets = photoSetFiles(data);
  return (
    <DecidedPhotoFiles>
      {(photos) => {
        const byId = new Map(
          photos.flatMap((photo) => {
            const id = photoIdOf(photo);
            return id === undefined ? [] : [[id, photo] as const];
          }),
        );
        return children({ sets, photos, byId });
      }}
    </DecidedPhotoFiles>
  );
}
