import type { PhotoBook } from "@portfolio/lib/photo-book";

/** Whether the portfolio's Books page shows the book, set by **Show on portfolio** on its Info tab. */
export function isOnPortfolio(book: Pick<PhotoBook, "portfolio">): boolean {
  return book.portfolio === true;
}

/** The book shown on the portfolio's Books page, or taken off it, the field left out while off. */
export function setOnPortfolio(book: PhotoBook, on: boolean): PhotoBook {
  const { portfolio: _portfolio, ...rest } = book;
  return on ? { ...rest, portfolio: true } : rest;
}
