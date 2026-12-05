import { usePlacesIndexFor } from "#routes/books/$id/-hooks/use-places-index";
import { useCaptionFor, usePartsFor } from "#routes/books/$id/-utils/book-captions";
import type { PageLook } from "#routes/books/$id/-utils/page-actions";
import { pageGuides } from "#routes/books/$id/-utils/photo-book-guides";
import { previewLook } from "#routes/books/$id/-utils/print-look";
import { printGuides } from "#stores/photo-book-guides";
import { printPreview } from "#stores/photo-book-print-preview";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import { pageSides } from "@servenup/books-shared/src/utils/photo-book-order";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import type { CaptionTemplate } from "@servenup/shared/utils/caption-place-form";

/**
 * The look every page of the open book is drawn with: its photos, captions and sizes, Blurb's
 * guides while **Show bleed and safe boundary** is on, and, on a tab that can (canPrint) while
 * **Preview** is on **Print (Blurb)**, the pages as **PDF for Blurb** prints them.
 */
export function useBookLook(
  book: PhotoBook,
  photos: Map<string, SocialPhoto>,
  template: CaptionTemplate | undefined,
  canPrint: boolean,
): PageLook {
  const showGuides = printGuides.use();
  const print = printPreview.use();
  const look: PageLook = {
    photos,
    captionFor: useCaptionFor(photos, template, book),
    partsFor: usePartsFor(photos, template, book),
    layouts: book.layouts ?? [],
    sides: pageSides(book),
    noTitles: book.noTitles === true,
    placesIndexFor: usePlacesIndexFor(book, photos),
    guides: showGuides ? pageGuides(book) : null,
    // The page size and print offsets are set by previewLook, for the version shown.
    aspect: 1,
    printWidth: null,
    printOffsets: false,
  };
  return previewLook(book, look, print, canPrint);
}
