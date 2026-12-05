/** The photo books set to **Show on portfolio**, each with its photos, from the Photo Books plugin's `vite.ts`. */
declare module "virtual:published-books" {
  export const publishedBooks: import("#utils/published-book-files").PublishedBookFile[];
}

/** How many photo books are on the portfolio, from the Photo Books plugin's `vite.ts`. */
declare module "virtual:published-book-count" {
  export const publishedBookCount: number;
}
