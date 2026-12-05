import { Link } from "@tanstack/react-router";
import { CircleHelpIcon, ImageIcon, PencilIcon, Undo2Icon } from "lucide-react";
import { CollapsiblePanel } from "#components/collapsible-panel";
import { SeeInGallery } from "#components/gallery/see-in-gallery";
import { Slot } from "#components/slot";
import { Button } from "#components/ui/button";
import type { InFlightFileRead, InFlightImages } from "#queries/photos";
import { useLocalEditsStore } from "#stores/local-edits";
import { squareImages } from "#utils/offline-thumbnails";
import { UNDECIDED } from "#utils/photo-fields";
import { count } from "@servenup/shared/utils/words";

/** A photo file the Undecided mark is set on. */
interface MarkedFile {
  path: string;
  data?: unknown;
}

/**
 * Sets or clears the `undecided` mark on each of the files, as a local edit until Commit, such as
 * the Gallery's chosen photos.
 */
export function useSetUndecided() {
  const setField = useLocalEditsStore((s) => s.setField);
  return (files: MarkedFile[], undecided: boolean) =>
    setField(
      UNDECIDED,
      files.map((file) => ({
        path: file.path,
        before: (file.data ?? {}) as Record<string, unknown>,
        // Left out (null) rather than false, so a photo moved back is as it was.
        value: undecided ? true : null,
      })),
    );
}

/**
 * Takes a photo just named on the Photo page out of the Undecided queue, by dropping an Undecided
 * mark kept as a local edit, so naming a photo set aside still puts it on the portfolio. `data` is
 * the file's JSON as saved.
 */
export function useLeaveUndecided() {
  const setField = useLocalEditsStore((s) => s.setField);
  return (path: string, data: Record<string, unknown>) =>
    setField(UNDECIDED, [{ path, before: data, value: data[UNDECIDED] ?? null }]);
}

/** Whether the photo can go in the Undecided queue: its JSON was read and it's kept, with or without a title. */
function canMoveToUndecided(file: InFlightFileRead): boolean {
  return !file.error && file.status !== "removed";
}

/**
 * A button that moves a photo to the Undecided queue, out of the list of photos in flight, as a
 * draft the portfolio doesn't show, whether it has a title or not, until it's moved back.
 */
export function MoveToUndecided({ file }: { file: InFlightFileRead }) {
  const setUndecided = useSetUndecided();
  if (!canMoveToUndecided(file)) return null;
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-muted-foreground"
      title="Set this photo aside until you decide on it. It stays saved, as a draft the portfolio doesn't show, even with a title."
      onClick={() => setUndecided([file], true)}
    >
      <CircleHelpIcon />
      Undecided
    </Button>
  );
}

/**
 * The Undecided queue, a panel collapsed to its count until it's opened: the photos set aside from
 * the list of photos in flight, titled or not, each with Edit, to name it on the Photo page, and
 * Move back. Nothing while it's empty.
 */
export function UndecidedQueue({
  files,
  images,
  fromGallery,
  title = "Undecided",
}: {
  files: InFlightFileRead[];
  images: InFlightImages;
  /** True for photos on the base branch, which the Photo page opens as the Gallery does. */
  fromGallery?: boolean;
  /** The panel's heading, such as "Undecided on main" beside the photos in flight's own. */
  title?: string;
}) {
  if (files.length === 0) return null;
  return (
    <CollapsiblePanel title={title} count={`${count(files.length, "photo")} set aside`}>
      <p className="text-muted-foreground text-sm">
        Photos set aside. They stay saved as drafts the portfolio doesn&apos;t show, even with a
        title, and Next untitled photo skips them. Moving one back, or naming an untitled one,
        returns it to the list.
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {files.map((file) => (
          <DraftTile
            key={file.path}
            file={file}
            imageUrl={images.byPath[file.path]?.url}
            undecided
            fromGallery={fromGallery}
          />
        ))}
      </ul>
    </CollapsiblePanel>
  );
}

interface DraftTileProps {
  file: InFlightFileRead;
  imageUrl?: string;
  /** Whether it's in the Undecided queue, so it gets Move back rather than Undecided. */
  undecided?: boolean;
  /** True for a photo on the base branch, which the Photo page opens as the Gallery does. */
  fromGallery?: boolean;
}

/**
 * A draft as a tile: its Square Thumbnail, file name, Edit, Move back when it's in
 * the Undecided queue or Undecided when it isn't, plugins' buttons (such as Compare), and a link to
 * its place on the Gallery.
 */
export function DraftTile({ file, imageUrl, undecided, fromGallery }: DraftTileProps) {
  const name = file.path.split("/").pop() ?? file.path;
  return (
    <li className="flex min-w-0 flex-col gap-1.5">
      <span className="bg-muted flex aspect-square items-center justify-center overflow-hidden rounded-md border">
        <TileImage data={file.data} imageUrl={imageUrl} />
      </span>
      <span className="truncate text-xs" title={name}>
        {name}
      </span>
      <span className="flex flex-wrap gap-1">
        {imageUrl && <TileEdit path={file.path} fromGallery={fromGallery} />}
        {undecided ? <MoveBack file={file} /> : <MoveToUndecided file={file} />}
        <Slot id="drafts.tile-tools" file={file} />
        <SeeInGallery path={file.path} undecided={undecided} />
      </span>
    </li>
  );
}

/** The photo's Square Thumbnail from the offline copy, or an image icon without an image in R2. */
function TileImage({ data, imageUrl }: { data: unknown; imageUrl?: string }) {
  const square = imageUrl && squareImages(data, imageUrl);
  if (!square) return <ImageIcon className="text-muted-foreground size-5" />;
  return <img src={square.square} alt="" loading="lazy" className="size-full object-cover" />;
}

/** Opens the photo on the Photo page, as the Gallery does for a photo on the base branch. */
function TileEdit({ path, fromGallery }: { path: string; fromGallery?: boolean }) {
  const search = fromGallery ? { edit: path, from: "gallery" as const } : { edit: path };
  return (
    <Button variant="outline" size="sm" asChild>
      <Link to="/exif" search={search}>
        <PencilIcon />
        Edit
      </Link>
    </Button>
  );
}

/** Takes the photo out of the Undecided queue. */
function MoveBack({ file }: { file: InFlightFileRead }) {
  const setUndecided = useSetUndecided();
  return (
    <Button variant="ghost" size="sm" onClick={() => setUndecided([file], false)}>
      <Undo2Icon />
      Move back
    </Button>
  );
}
