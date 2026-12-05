import type { PublishedBookFile } from "#utils/published-book-files";
import type { BookSlot, PageSide, PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import type { GeneratedPage } from "@servenup/books-shared/src/utils/photo-book-generated";
import { bookSlots, pageSides } from "@servenup/books-shared/src/utils/photo-book-order";
import {
  type IndexEntry,
  placesIndex,
} from "@servenup/books-shared/src/utils/photo-book-places-index";
import {
  bookTemplate,
  slotCaption,
  templateCaption,
} from "@servenup/books-shared/src/utils/photo-book-slot-caption";
import captionTemplateFile from "@servenup/photo-data/captions/CAPTIONS.json";
import localizations from "@servenup/photo-data/localizations/LOCALIZATIONS.json";
import places from "@servenup/photo-data/places/PLACES.json";
import {
  type CaptionTemplate,
  defaultCaptionTemplate,
} from "@servenup/shared/utils/caption-place-form";
import { type CaptionLists, captionLists } from "@servenup/shared/utils/caption-template";
import { albums, genres, tags } from "@servenup/shared/utils/groups";
import { isObject } from "@servenup/shared/utils/values";

/** The platform of the caption templates made for photo books, the Photo Book. */
const PHOTO_BOOK_PLATFORM = "photobook";

/** What a book on the portfolio is drawn with: its captions, its photos and its Places Index. */
export interface PublishedLook {
  /** The book's file. */
  book: PhotoBook;
  /** Which side of the open book each page is on, which sets how a custom layout draws it. */
  sides: Map<string, PageSide>;
  /** The photo file a place's photo path names; undefined for one the portfolio doesn't have. */
  photo: (path: string) => Record<string, unknown> | undefined;
  /** What a place's caption says, as the pipeline prints it. */
  captionFor: (slot: BookSlot) => string;
  /** The Places Index a generated page shows, from the photos in the book. */
  placesIndexFor: (generated: GeneratedPage) => IndexEntry[];
}

/** The lists a caption names, from the committed places, localizations, albums, tags and genres. */
function portfolioLists(): CaptionLists {
  const data = (list: unknown) => ({ data: Array.isArray(list) ? list : [] });
  return captionLists({
    base: {
      places: data(places),
      localizations: data(localizations),
      albums: data(albums),
      tags: data(tags),
      genres: data(genres),
    },
  });
}

/** The committed caption templates. */
function captionTemplates(): CaptionTemplate[] {
  const all: unknown[] = Array.isArray(captionTemplateFile) ? captionTemplateFile : [];
  return all.filter((t): t is CaptionTemplate => isObject(t) && typeof t.template === "string");
}

/**
 * How a book on the portfolio is drawn, as the pipeline's **Save as PDF** draws it: each caption
 * from the book's template (or the Photo Book's default) filled in from its photo's file, or the
 * one written by hand, and the Places Index from the photos on its pages.
 */
export function publishedLook(file: PublishedBookFile, lists = portfolioLists()): PublishedLook {
  const book = file.book as unknown as PhotoBook;
  const photo = (path: string) => {
    const data = file.photos[path];
    return isObject(data) ? data : undefined;
  };
  const template = bookTemplate(captionTemplates(), book, (all) =>
    defaultCaptionTemplate(all, PHOTO_BOOK_PLATFORM),
  );
  const captionFor = (slot: BookSlot) =>
    slotCaption(
      slot,
      () => {
        const fields = photo(slot.photo);
        return fields
          ? templateCaption(fields, slot, template, lists, book)
          : { text: "", titled: false };
      },
      book.noCaptionTitles,
    );
  const fields = bookSlots(book).flatMap(({ slot }) => {
    const data = photo(slot.photo);
    return data ? [data] : [];
  });
  return {
    book,
    sides: pageSides(book),
    photo,
    captionFor,
    placesIndexFor: (generated) => placesIndex(fields, lists, generated),
  };
}
