/** How many photos have an unedited original the portfolio may show, from the `shown-originals` Vite plugin. */
declare module "virtual:shown-originals" {
  export const shownOriginals: number;
}

/** The photo books set to **Show on portfolio**, each with its photos, from the `published-books` Vite plugin. */
declare module "virtual:published-books" {
  export const publishedBooks: import("@/utils/published-book-files").PublishedBookFile[];
}

/** How many photo books are on the portfolio, from the `published-books` Vite plugin. */
declare module "virtual:published-book-count" {
  export const publishedBookCount: number;
}
