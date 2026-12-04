import { useSearch } from "@tanstack/react-router";
import { useMemo } from "react";
import { Card, CardContent } from "#components/ui/card";
import { photoBooks } from "#queries/photo-books";
import type { InFlightFileRead } from "#queries/photos";
import { type ViewerLikes, viewerLikes } from "#queries/viewer-likes";
import { useCombinedData } from "#stores/combined-data";
import { type LocalEdit, useLocalEditsStore } from "#stores/local-edits";
import type { CombinedPhoto } from "#utils/group-photos";
import { readEntries } from "#utils/smart-album-photos";
import { editedData } from "#utils/undecided";
import { CameraFilterBar } from "@servenup/shared/components/camera-filters";
import { ScriptDisplayProvider } from "@servenup/shared/components/script-display-provider";
import {
  CAMERA_FILTER_KEYS,
  type CameraFilters,
  filterWithCamera,
  parseCameraFilters,
} from "@servenup/shared/utils/camera-filters";
import {
  COLOR_FILTER_KEYS,
  type ColorFilters,
  colorFilterCount,
  filterByColors,
  parseColorFilters,
} from "@servenup/shared/utils/color-search";
import type { BookRef } from "@servenup/shared/utils/in-book";
import type { Liker } from "@servenup/shared/utils/liked-by";
import type { PhotoBook } from "@servenup/shared/utils/photo-book";
import { photosInBook } from "@servenup/shared/utils/photo-book-order";
import {
  FILTER_KEYS,
  type PhotoFilters,
  filterCount,
  parseFilters,
} from "@servenup/shared/utils/photo-filters";
import type { Photo } from "@servenup/shared/utils/photos";

/**
 * The portfolio Grid's filters as the Gallery keeps them in the URL: places, album, tag and genre,
 * camera, lens, the setting and time of day sliders, and colors.
 */
export type GridFilters = PhotoFilters & CameraFilters & ColorFilters;

/** The search params the Grid's filters are kept in, which the Gallery's Clear filters clears too. */
export const GRID_FILTER_PARAMS: readonly string[] = [
  ...FILTER_KEYS,
  ...CAMERA_FILTER_KEYS,
  ...COLOR_FILTER_KEYS,
];

/** The Grid's filters in the Gallery's search params, leaving out anything else. */
export function parseGridFilters(search: Record<string, unknown>): GridFilters {
  return { ...parseFilters(search), ...parseCameraFilters(search), ...parseColorFilters(search) };
}

/** How many of the Grid's filters are set. */
function gridFilterCount(search: Record<string, unknown>): number {
  const camera = Object.keys(parseCameraFilters(search)).length;
  return filterCount(parseFilters(search)) + camera + colorFilterCount(parseColorFilters(search));
}

/** A photo file the Grid's filters can read: its path and its JSON, or why it couldn't be read. */
type GridFile = Pick<InFlightFileRead, "path" | "data" | "error">;

/** The Gallery's photos as the portfolio reads them, and which file each one is, by its ID. */
interface GalleryPhotos {
  photos: Photo[];
  paths: Map<number, string>;
}

/** The people whose Like list has each photo, by photo ID, from User Likes as the next Commit will have them. */
function likersByPhoto(viewers: ViewerLikes[]): Map<number, Liker[]> {
  const byPhoto = new Map<number, Liker[]>();
  for (const { id, name, photos } of viewers) {
    for (const photo of new Set(photos))
      byPhoto.set(photo, [...(byPhoto.get(photo) ?? []), { id, name }]);
  }
  return byPhoto;
}

/**
 * The photo books each photo file is placed in, by its path, from the photo books as the next
 * Commit will have them. Only a photo on a page that's in the book counts, not one on a page
 * left out of it or one that's only in the book's album.
 */
function booksByPath(books: PhotoBook[]): Map<string, BookRef[]> {
  const byPath = new Map<string, BookRef[]>();
  for (const book of books) {
    const ref = { id: book.id, name: book.name };
    for (const path of photosInBook(book)) byPath.set(path, [...(byPath.get(path) ?? []), ref]);
  }
  return byPath;
}

/** Who liked each photo, by its ID, and which photo books each file is in, by its path. */
interface GalleryGroups {
  likers: Map<number, Liker[]>;
  books: Map<string, BookRef[]>;
}

/**
 * The files as the portfolio reads its photos, with the local edits made, each saying whose Like
 * lists it's in and which photo books it's placed in, for the Groups picker's **Likes** and
 * **Book**. A file whose JSON couldn't be read, or that has no date, has no photo, so the Grid's
 * filters never show it.
 */
function galleryPhotos(
  files: GridFile[],
  edits: Record<string, LocalEdit>,
  { likers, books }: GalleryGroups,
): GalleryPhotos {
  const entries = files.flatMap((file) => {
    const data = editedData(file, edits);
    return typeof data === "object" && data !== null ? [{ path: file.path, data }] : [];
  });
  const read = readEntries(entries.map(({ data }) => data as CombinedPhoto));
  const paths = new Map(read.ids.map((id, index) => [id, entries[index]?.path ?? ""]));
  const photos = read.photos.map((photo) => ({
    ...photo,
    likedBy: likers.get(photo.id),
    books: books.get(paths.get(photo.id) ?? ""),
  }));
  return { photos, paths };
}

/**
 * The portfolio Grid's filters on the Gallery (and the Photo Book's drawer): the photos of `files` (some of `all`, the Gallery's
 * every file), which the filters' counts are out of, and the files the URL's filters leave, in the
 * same order. While none is set, every file is left, even one the portfolio couldn't place in time.
 */
export function useGridFilters<T extends GridFile>(all: T[], files: T[]) {
  const search = useSearch({ strict: false }) as Record<string, unknown>;
  const edits = useLocalEditsStore((s) => s.edits);
  const { data } = useCombinedData();
  const groups = useMemo(
    () => ({ likers: likersByPhoto(viewerLikes(data)), books: booksByPath(photoBooks(data)) }),
    [data],
  );
  const { photos: every, paths } = useMemo(
    () => galleryPhotos(all, edits, groups),
    [all, edits, groups],
  );
  const listed = new Set(files.map(({ path }) => path));
  const photos = every.filter(({ id }) => listed.has(paths.get(id) ?? ""));
  const count = gridFilterCount(search);
  if (count === 0) return { photos, count, shown: files };
  const kept = new Set(
    filterByColors(filterWithCamera(photos, search), search).map(({ id }) => paths.get(id)),
  );
  return { photos, count, shown: files.filter((file) => kept.has(file.path)) };
}

/**
 * The portfolio Grid's **Show filters** button and panel (or, bare, the filters always shown, for a
 * flyout that opens them itself), the same filters as there: places,
 * album, tag, genre, camera, lens, the setting and time of day sliders, and colors. `photos` is
 * what the Gallery's other filters leave, which the counts are out of.
 */
export function GridFilterBar({ photos, bare }: { photos: Photo[]; bare?: boolean }) {
  if (photos.length === 0) return null;
  // CameraFilterBar has the Visuals picker (colors and orientation) itself, so no extra here.
  const bar = <CameraFilterBar photos={photos} bare={bare} />;
  return (
    <ScriptDisplayProvider>
      {bare ? (
        <div className="text-sm">{bar}</div>
      ) : (
        <Card className="py-4">
          <CardContent className="px-4 text-sm">{bar}</CardContent>
        </Card>
      )}
    </ScriptDisplayProvider>
  );
}
