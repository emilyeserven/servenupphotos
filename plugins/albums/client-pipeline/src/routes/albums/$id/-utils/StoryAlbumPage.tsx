import type { ReactNode } from "react";
import { AlbumContext } from "#routes/albums/$id/-components/AlbumPage";
import { StoryOrganize } from "@servenup/client-pipeline/src/utils/story-organize";

// Gives an album tab's Storybook story (docs/storybook.md) the album it shows, as `AlbumPage` does.

/** Draws `children` as a tab of the first album, once the albums are read. */
export function StoryAlbumPage({ children }: { children: ReactNode }) {
  return (
    <StoryOrganize>
      {(organize) => {
        const group = organize.albums[0];
        if (!group) return null;
        return (
          <AlbumContext.Provider value={{ kind: "albums", group, organize }}>
            {children}
          </AlbumContext.Provider>
        );
      }}
    </StoryOrganize>
  );
}
