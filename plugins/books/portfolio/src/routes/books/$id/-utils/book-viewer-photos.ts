import type { ViewerView } from "#routes/books/$id/-utils/book-viewer-views";
import type { BookPage } from "@servenup/books-shared/src/utils/photo-book";

/** A photo on a book's pages, by its ID, and the first view of the Book viewer it's on. */
export interface BookViewerPhoto {
  id: number;
  view: number;
}

/** The pages a view shows: none for a cover. */
function viewPages(view: ViewerView): BookPage[] {
  if (view.kind === "spread") return view.pages;
  if (view.kind === "page") return [view.page];
  return [];
}

/** The photo ID in a photo file, when it has a whole number one. */
function photoId(file: Record<string, unknown> | undefined): number | undefined {
  const id = file?.id;
  return typeof id === "number" && Number.isInteger(id) ? id : undefined;
}

/**
 * Every photo on a book's pages, each once, in the order the book shows them (page by page, each
 * page's places in order), with the first view it's on, so the photo viewer can step through the
 * book's photos and the book can turn to the one shown. photo reads a place's photo file by its
 * path; places without a photo, or whose file the portfolio doesn't have, are left out.
 */
export function bookViewerPhotos(
  views: readonly ViewerView[],
  photo: (path: string) => Record<string, unknown> | undefined,
): BookViewerPhoto[] {
  const seen = new Set<number>();
  return views.flatMap((view, at) =>
    viewPages(view).flatMap((page) =>
      page.slots.flatMap((slot): BookViewerPhoto[] => {
        const id = slot.photo ? photoId(photo(slot.photo)) : undefined;
        if (id === undefined || seen.has(id)) return [];
        seen.add(id);
        return [{ id, view: at }];
      }),
    ),
  );
}
