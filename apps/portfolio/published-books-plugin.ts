import { readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { withoutPrivate } from "./private-notes.ts";
import { publishedBookFiles } from "./src/utils/published-book-files.ts";

/** The module with every photo book on the portfolio, and the one with only how many there are. */
const BOOKS = "virtual:published-books";
const BOOK_COUNT = "virtual:published-book-count";

/** The JSON in file, or null when it's missing or unreadable. */
function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** The photo file at a path in the repository, without its pipeline-only fields; null when it can't be read. */
function readPhoto(root: string, file: string): unknown {
  const photo = readJson(path.join(root, file));
  return photo && typeof photo === "object" ? withoutPrivate(photo) : null;
}

/**
 * Gives the app `virtual:published-books`, the photo books in the combined list at file
 * (PHOTOBOOKS.json) set to **Show on portfolio**, each with the photo files its pages place, so the
 * books the pipeline keeps to itself never reach the portfolio, and `virtual:published-book-count`,
 * how many there are, so the site menu can leave out Books without loading them. root is the
 * repository's, which the books' photo paths start from. See docs/portfolio-books.md.
 */
export function publishedBooksPlugin(file: string, root: string): Plugin {
  return {
    name: "published-books",
    resolveId: (id) => (id === BOOKS || id === BOOK_COUNT ? `\0${id}` : null),
    load(id) {
      if (id !== `\0${BOOKS}` && id !== `\0${BOOK_COUNT}`) return null;
      this.addWatchFile(file);
      const books = publishedBookFiles(readJson(file), (photo) => readPhoto(root, photo));
      return id === `\0${BOOKS}`
        ? `export const publishedBooks = ${JSON.stringify(books)};`
        : `export const publishedBookCount = ${books.length};`;
    },
  };
}
