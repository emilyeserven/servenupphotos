import { type ReactNode, useMemo } from "react";
import { BookPhotoOpener } from "#routes/books/$id/-components/BookPhoto";
import { bookViewerPhotos } from "#routes/books/$id/-utils/book-viewer-photos";
import type { ViewerView } from "#routes/books/$id/-utils/book-viewer-views";
import type { PublishedLook } from "#routes/books/$id/-utils/published-book-look";
import { PhotoLightbox } from "@servenup/portfolio/src/components/photo-lightbox";
import { showablePhoto } from "@servenup/portfolio/src/utils/shown-photo";
import type { ImagePhoto } from "@servenup/portfolio/src/utils/spotlight-zones";
import { type Photo, type PhotoEntry, photosFromData } from "@servenup/shared/utils/photos";

/** A photo on the book's pages as the photo viewer shows it, with the view it's on. */
interface PlacedPhoto {
  photo: ImagePhoto;
  view: number;
}

/** The photo with its resized versions in R2, or undefined for one without them. */
function withImage(photo: Photo | undefined): ImagePhoto | undefined {
  return photo?.image ? { ...photo, image: photo.image } : undefined;
}

/**
 * The photo the photo viewer shows for a photo file in the book: the site's own, or, for one the
 * site leaves out (such as a Lower Tier photo), one read from the book's copy of its file; undefined
 * for one without resized versions in R2.
 */
function viewerPhoto(id: number, file: Record<string, unknown>): ImagePhoto | undefined {
  return showablePhoto(id) ?? withImage(photosFromData([file as unknown as PhotoEntry])[0]);
}

/** Every photo on the book's pages the photo viewer can show, in the book's order, with its view. */
function placedPhotos(look: PublishedLook, views: readonly ViewerView[]): PlacedPhoto[] {
  const files = new Map<number, Record<string, unknown>>();
  const photo = (path: string) => {
    const file = look.photo(path);
    if (typeof file?.id === "number") files.set(file.id, file);
    return file;
  };
  return bookViewerPhotos(views, photo).flatMap(({ id, view }) => {
    // bookViewerPhotos only gives the IDs of files photo has read.
    const shown = viewerPhoto(id, files.get(id)!);
    return shown ? [{ photo: shown, view }] : [];
  });
}

interface BookLightboxProps {
  look: PublishedLook;
  views: readonly ViewerView[];
  /** The ID of the photo open in the photo viewer, from the address; undefined while none is. */
  open: number | undefined;
  /** Turns to view and opens the photo with this ID, or closes the photo viewer for undefined. */
  onGo: (view: number, photo?: number) => void;
  /** The view shown, kept when the photo viewer closes. */
  at: number;
  /** The book's pages, whose photos open in the photo viewer when clicked. */
  children: ReactNode;
}

/**
 * The Book viewer's photo viewer: clicking a photo on the pages opens it larger, as the Grid's
 * photo viewer does, stepping through the book's photos in order. The book turns to the page with
 * the photo shown, so closing the viewer leaves the book open there.
 */
export function BookLightbox({ look, views, open, onGo, at, children }: BookLightboxProps) {
  const placed = useMemo(() => placedPhotos(look, views), [look, views]);
  const byId = useMemo(() => new Map(placed.map((p) => [p.photo.id, p])), [placed]);
  const show = (id: number) => {
    const found = byId.get(id);
    if (found) onGo(found.view, id);
  };
  const opener = (id: number) => (byId.has(id) ? () => show(id) : undefined);
  return (
    <BookPhotoOpener value={opener}>
      {children}
      <PhotoLightbox
        photo={(open !== undefined && byId.get(open)?.photo) || null}
        photos={placed.map((p) => p.photo)}
        onShow={(photo) => show(photo.id)}
        onClose={() => onGo(at)}
      />
    </BookPhotoOpener>
  );
}
