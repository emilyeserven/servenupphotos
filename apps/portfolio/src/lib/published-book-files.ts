// Imported by published-books-plugin.ts in the Vite config as well as by the app, so this file
// imports by relative path.
import { isObject } from "../../../../shared/utils/values.ts";

/**
 * A photo book on the portfolio, as the Books page draws it: its file, as the pipeline saves it,
 * and the photo files its pages place, by the path its pages give them.
 */
export interface PublishedBookFile {
  /** The book's file, a PhotoBook, from the combined photo book list. */
  book: Record<string, unknown> & { id: string; name: string };
  /** Each photo its pages place, by its file's path, such as `apps/portfolio/src/data/photos/dscf9608.json`. */
  photos: Record<string, unknown>;
}

/** The paths of every photo the book's pages place, each once. */
function photoPaths(book: Record<string, unknown>): string[] {
  const pages = Array.isArray(book.pages) ? book.pages : [];
  const paths = pages.flatMap((page: unknown) =>
    isObject(page) && Array.isArray(page.slots)
      ? page.slots.flatMap((slot: unknown) =>
          isObject(slot) && typeof slot.photo === "string" && slot.photo ? [slot.photo] : [],
        )
      : [],
  );
  return [...new Set(paths)];
}

/** Whether a photo book file is one the portfolio shows: one with an ID and a name, set to **Show on portfolio**. */
function isShown(book: unknown): book is PublishedBookFile["book"] {
  return (
    isObject(book) &&
    book.portfolio === true &&
    typeof book.id === "string" &&
    typeof book.name === "string"
  );
}

/**
 * The books in the combined photo book list (PHOTOBOOKS.json) set to **Show on portfolio**, by
 * name, each with the photo files its pages place, read with readPhoto (null for one that can't be
 * read, which the book then draws as an empty place).
 */
export function publishedBookFiles(
  books: unknown,
  readPhoto: (path: string) => unknown,
): PublishedBookFile[] {
  if (!Array.isArray(books)) return [];
  return books
    .filter(isShown)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((book) => ({
      book,
      photos: Object.fromEntries(
        photoPaths(book).flatMap((path) => {
          const photo = readPhoto(path);
          return photo === null ? [] : [[path, photo]];
        }),
      ),
    }));
}
