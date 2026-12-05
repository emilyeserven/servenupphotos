import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { ViewerLikes } from "#queries/likes";
import { viewerLikes } from "#queries/likes";
import { type SharedLike, sharedLikes } from "#routes/likes/shared/-utils/shared-likes";
import {
  type SavedPhoto,
  useSavedPhotos,
} from "@servenup/client-pipeline/src/components/saved-photo-picker";
import {
  type OrganizeResponse,
  organizeQuery,
} from "@servenup/client-pipeline/src/queries/organize";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

// The Like lists and what the Shared Likes page reads with them, for the Likes plugin's Storybook
// stories (docs/storybook.md), from the sample LIKES.json and /api answers.

/** What the Shared Likes stories get: the Like lists, the photos in more than one, and the rest the page reads. */
interface StorySharedLikes {
  lists: ViewerLikes[];
  shared: SharedLike[];
  saved: ReadonlyMap<number, SavedPhoto>;
  organize: OrganizeResponse;
}

/** Draws `children` with the Like lists and the photos at least two of them share, once read. */
export function StorySharedLikesData({
  children,
}: {
  children: (likes: StorySharedLikes) => ReactNode;
}) {
  const { data } = useCombinedData();
  const organize = useQuery(organizeQuery).data;
  const saved = useSavedPhotos();
  if (!data || !organize || saved.pending) return null;
  const lists = viewerLikes(data);
  return children({
    lists,
    shared: sharedLikes(lists, 2),
    saved: savedById(saved.photos),
    organize,
  });
}

/** A saved photo's ID from its photo JSON, if it has one. */
function savedId(photo: SavedPhoto): number | undefined {
  const id = (photo.file.data as { id?: unknown } | undefined)?.id;
  return typeof id === "number" ? id : undefined;
}

/** The saved photos by ID, the first file for each. */
function savedById(photos: SavedPhoto[]): Map<number, SavedPhoto> {
  const byId = new Map<number, SavedPhoto>();
  for (const photo of photos) {
    const id = savedId(photo);
    if (id !== undefined && !byId.has(id)) byId.set(id, photo);
  }
  return byId;
}
