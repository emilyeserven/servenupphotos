import { PrintSizePicker } from "#routes/printing/-components/print-size-picker";
import { MinPpiField } from "#routes/printing/queue/-components/min-ppi-field";
import { QueueCard } from "#routes/printing/queue/-components/queue-card";
import { queuePhotos } from "#routes/printing/queue/-utils/queue-photos";
import { printQueueAlbum } from "#stores/printing";
import { bookAlbums } from "@servenup/client-pipeline/src/components/photo-book/album-photos";
import { AlbumSelect } from "@servenup/client-pipeline/src/components/photo-book/album-select";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Card, CardContent } from "@servenup/client-pipeline/src/components/ui/card";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { currentPhotos } from "@servenup/client-pipeline/src/utils/group-photos";
import type { BookAlbum } from "@servenup/client-pipeline/src/utils/photo-book-album";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { SELECT_CLASS } from "@servenup/shared/utils/segmented-control";

/**
 * The Print Queue page's content: the album used as the print queue, the print size, and the
 * queue's photos, each with how clear it prints at that size.
 */
export function PrintQueue() {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the albums…">
      {(data) => <Queue data={data} />}
    </QueryResult>
  );
}

function Queue({ data }: { data: CombinedData }) {
  const albumId = printQueueAlbum.use();
  const albums = bookAlbums(data);
  const album = albums.find((a) => a.id === albumId);
  return (
    <>
      <QueueSettings albums={albums} albumId={albumId} />
      {album ? (
        <QueueCard
          album={album}
          photos={queuePhotos(currentPhotos(data)?.photos ?? [], albums, albumId)}
        />
      ) : (
        <EmptyNote>Choose an album to use as the print queue.</EmptyNote>
      )}
    </>
  );
}

/** The album picked as the print queue, and the print size its photos are checked at. */
function QueueSettings({ albums, albumId }: { albums: BookAlbum[]; albumId: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Print queue album</span>
          <AlbumSelect
            albums={albums}
            value={albumId}
            onChange={(id) => printQueueAlbum.set(id)}
            className={`${SELECT_CLASS} self-start`}
          />
          <span className="text-muted-foreground">
            Add photos to this album to queue them for printing. The choice is kept in this browser.
          </span>
        </label>
        <PrintSizePicker />
        <MinPpiField />
      </CardContent>
    </Card>
  );
}
