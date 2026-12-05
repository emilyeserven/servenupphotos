import type { ReactNode } from "react";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { bookAlbums } from "@servenup/client-pipeline/src/utils/book-album-photos";
import {
  currentPhotos,
  type CombinedPhoto,
} from "@servenup/client-pipeline/src/utils/group-photos";
import type { BookAlbum } from "@servenup/client-pipeline/src/utils/photo-book-album";

// The photos and albums for the Printing plugin's Storybook stories (docs/storybook.md), read from
// the sample combined lists like the pages read them.

/** What the stories get: the photos with their sizes, and the first album as the print queue. */
interface StoryPrinting {
  photos: CombinedPhoto[];
  album: BookAlbum | undefined;
}

/** The current photos that have a size, for the checks to rate. */
function sizedPhotos(data: CombinedData): CombinedPhoto[] {
  return (currentPhotos(data)?.photos ?? []).filter(
    (photo) => typeof photo.width === "number" && typeof photo.height === "number",
  );
}

/** Draws `children` with the photos and the first album, once the combined lists are read. */
export function StoryPrintingData({
  children,
}: {
  children: (printing: StoryPrinting) => ReactNode;
}) {
  const { data } = useCombinedData();
  return data ? children({ photos: sizedPhotos(data), album: bookAlbums(data)[0] }) : null;
}

/** Draws `children` with the first photo that has a size, once the combined lists are read. */
export function StoryPrintPhoto({ children }: { children: (photo: CombinedPhoto) => ReactNode }) {
  return (
    <StoryPrintingData>
      {({ photos }) => (photos[0] ? children(photos[0]) : null)}
    </StoryPrintingData>
  );
}
