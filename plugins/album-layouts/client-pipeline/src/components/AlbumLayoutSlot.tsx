import { AlbumLayoutCard } from "#components/AlbumLayoutCard";
import { albumLayoutFor } from "#queries/album-layouts";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import type { Group } from "@servenup/client-pipeline/src/queries/organize";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

/**
 * An album page's Layout tab, once the combined lists are read: the editor of its covers and rows,
 * started from its layout file as the next Commit will have it.
 */
export function AlbumLayoutSlot({ album, albums }: { album: Group; albums: Group[] }) {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the album's layout…">
      {(data) => (
        <AlbumLayoutCard
          key={album.id}
          album={album}
          albums={albums}
          saved={albumLayoutFor(data, album.id)}
        />
      )}
    </QueryResult>
  );
}
