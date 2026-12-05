import { photoBooks } from "#queries/photo-books";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import { photosInBook } from "@servenup/books-shared/src/utils/photo-book-order";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import type { BookRef } from "@servenup/shared/utils/in-book";

/**
 * The photo books each photo file is placed in, by its path. Only a photo on a page that's in the
 * book counts, not one on a page left out of it or one that's only in the book's album.
 */
export function booksByPath(books: PhotoBook[]): Map<string, BookRef[]> {
  const byPath = new Map<string, BookRef[]>();
  for (const book of books) {
    const ref = { id: book.id, name: book.name };
    for (const path of photosInBook(book)) byPath.set(path, [...(byPath.get(path) ?? []), ref]);
  }
  return byPath;
}

/** The books by file already worked out, by the photo data they came from. */
const cache = new WeakMap<CombinedData, Map<string, BookRef[]>>();

/** No photo data read yet: no photo is in a book. */
const NONE: Map<string, BookRef[]> = new Map();

/**
 * The photo books each photo file is placed in, by its path, from the photo books as the next
 * Commit will have them, for the Gallery's Book filter; the same map for the same data.
 */
export function inBooks(data: CombinedData | undefined): Map<string, BookRef[]> {
  if (!data) return NONE;
  const cached = cache.get(data);
  if (cached) return cached;
  const books = booksByPath(photoBooks(data));
  cache.set(data, books);
  return books;
}
