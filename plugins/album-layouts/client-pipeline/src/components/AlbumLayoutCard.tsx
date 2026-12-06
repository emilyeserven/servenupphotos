import { useMutation } from "@tanstack/react-query";
import { CheckIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";
import { AlbumImportDialog } from "#components/AlbumImportDialog";
import { CoverPicker } from "#components/CoverPicker";
import { LayoutPreview } from "#components/LayoutPreview";
import { LayoutRows } from "#components/LayoutRows";
import { saveAlbumLayoutMutation } from "#queries/album-layouts";
import {
  type LayoutDraft,
  albumExportText,
  emptyRow,
  sameLayout,
  savedLayout,
} from "#utils/album-layout-editor";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { useGroupPhotos } from "@servenup/client-pipeline/src/components/group-photo-grid";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { WaitingForCommit } from "@servenup/client-pipeline/src/components/waiting-for-commit";
import { albumDescendants, type Group } from "@servenup/client-pipeline/src/queries/organize";
import { albumPhotoOrder, photoId } from "@servenup/client-pipeline/src/utils/album-photo-order";
import { downloadFile } from "@servenup/client-pipeline/src/utils/download-blob";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";
import type { AlbumLayout } from "@servenup/shared/utils/album-layouts";

interface AlbumLayoutCardProps {
  album: Group;
  /** Every album, for the photos of the album's sub-albums. */
  albums: Group[];
  /** The album's layout file as the next Commit will have it; undefined while it has none. */
  saved: AlbumLayout | undefined;
}

/**
 * An album's cover photos and its rows of photos with Markdown text above and below each, as the
 * portfolio shows them, to edit, export as a JSON file and import from one, and save as the album's
 * own file in `album-layouts/`, a change waiting for Commit.
 */
export function AlbumLayoutCard({ album, albums, saved }: AlbumLayoutCardProps) {
  const [draft, setDraft] = useState(() => savedLayout(saved));
  const pool = useAlbumPool(album, albums);
  const save = useLayoutSave();
  const edit = (next: LayoutDraft) => {
    save.reset();
    setDraft(next);
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>Layout and covers</CardTitle>
        <CardDescription>
          How the portfolio shows this album: its covers on the Albums page, and its page as rows of
          up to 4 photos with text above and below each. The album's sub-albums' photos can be used
          too.
        </CardDescription>
        <CardAction className="flex flex-wrap justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            title="Save what's in the editor as a JSON file"
            onClick={() => downloadFile(`${album.id}.album.json`, albumExportText(album, draft))}
          >
            <DownloadIcon aria-hidden />
            Export
          </Button>
          <AlbumImportDialog album={album} inAlbum={pool.ids} onImport={edit} />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-6 text-sm lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <CoverPicker
            covers={draft.covers}
            photos={pool.photos}
            byId={pool.byId}
            onChange={(covers) => edit({ ...draft, covers })}
          />
          <LayoutRows
            layout={draft.layout}
            photos={pool.photos}
            byId={pool.byId}
            onChange={(layout) => edit({ ...draft, layout })}
          />
          <LayoutSaveBar
            album={album}
            saved={savedLayout(saved)}
            draft={draft}
            save={save}
            onUndo={() => edit(savedLayout(saved))}
          />
        </div>
        <LayoutPreview draft={draft} photos={pool.photos} byId={pool.byId} />
      </CardContent>
    </Card>
  );
}

/** The photos the album's layout can use, its own and its sub-albums', in its order, by ID too. */
function useAlbumPool(album: Group, albums: Group[]) {
  const ids = new Set([album.id, ...albumDescendants(albums, album.id)]);
  const { photos = [] } = useGroupPhotos("albums", ids);
  const ordered = albumPhotoOrder(photos, album.photoOrder);
  const byId = new Map<number, CombinedPhoto>(
    ordered.flatMap((photo) => {
      const id = photoId(photo);
      return id === undefined ? [] : [[id, photo] as const];
    }),
  );
  return { photos: ordered, byId, ids: new Set(byId.keys()) };
}

/** Saving the covers and layout, whose meta keeps the combined lists in step. */
type LayoutSave = ReturnType<typeof useLayoutSave>;

/** Saves the album's layout file. */
function useLayoutSave() {
  return useMutation(saveAlbumLayoutMutation);
}

interface LayoutSaveBarProps {
  album: Group;
  /** The covers and layout as saved, to tell whether the editor changed them. */
  saved: LayoutDraft;
  draft: LayoutDraft;
  save: LayoutSave;
  onUndo: () => void;
}

/** Save layout and Undo while the editor differs from the album's layout file, and what saving did. */
function LayoutSaveBar({ album, saved, draft, save, onUndo }: LayoutSaveBarProps) {
  const changed = !sameLayout(draft, saved);
  const blocked = draft.layout.some(emptyRow);
  const ready = [changed, !blocked, !save.isPending].every(Boolean);
  return (
    <div className="flex flex-col gap-2 border-t pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={!ready} onClick={() => save.mutate({ id: album.id, ...draft })}>
          {save.isPending && <Spinner />}
          Save layout
        </Button>
        <UndoButton show={changed} pending={save.isPending} onUndo={onUndo} />
        <BlockedNote show={blocked} />
      </div>
      <SaveOutcome save={save} />
    </div>
  );
}

function BlockedNote({ show }: { show: boolean }) {
  if (!show) return null;
  return <ErrorNote error="Give every row photos or text first." className="text-xs" />;
}

function UndoButton({
  show,
  pending,
  onUndo,
}: {
  show: boolean;
  pending: boolean;
  onUndo: () => void;
}) {
  if (!show) return null;
  return (
    <Button variant="outline" disabled={pending} onClick={onUndo}>
      Undo
    </Button>
  );
}

function SaveOutcome({ save }: { save: LayoutSave }) {
  if (save.isError) return <ErrorNote error={save.error} />;
  if (!save.isSuccess) return null;
  return (
    <p className="flex items-start gap-2">
      <CheckIcon className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
      <span>
        {save.data.changed ? (
          <>
            Saved the layout in the app. <WaitingForCommit />
          </>
        ) : (
          "The album already had that layout, so nothing changed."
        )}
      </span>
    </p>
  );
}
