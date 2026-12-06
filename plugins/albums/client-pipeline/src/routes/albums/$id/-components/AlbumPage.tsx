import { Outlet } from "@tanstack/react-router";
import { createContext, useContext } from "react";
import { AlbumTabs } from "#routes/albums/$id/-components/AlbumTabs";
import { GroupDetailPage } from "@servenup/client-pipeline/src/components/group-detail";
import type { GroupDetailProps } from "@servenup/client-pipeline/src/components/group-detail/types";

/** The album an album tab shows; `AlbumPage` gives it, and a tab's Storybook story too. */
export const AlbumContext = createContext<GroupDetailProps | undefined>(undefined);

/**
 * One album's page: its name, then the Photos, Info and Layout tabs, each its own address under
 * `/albums/<id>`, with the open tab's cards under them once the album is read.
 */
export function AlbumPage({ id }: { id: string }) {
  return (
    <GroupDetailPage kind="albums" id={id} tabs={<AlbumTabs id={id} />}>
      {(found) => (
        <AlbumContext.Provider value={found}>
          <Outlet />
        </AlbumContext.Provider>
      )}
    </GroupDetailPage>
  );
}

/** The album the open tab shows, with every album, tag and genre; only inside `AlbumPage`. */
export function useAlbumPage(): GroupDetailProps {
  const found = useContext(AlbumContext);
  if (!found) throw new Error("An album tab is only shown inside its album's page.");
  return found;
}
