import { type BookPage, type PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import {
  bookViews,
  isInsideCover,
  isPlaceholder,
  printedPages,
  unitsInBook,
} from "@servenup/books-shared/src/utils/photo-book-order";

/**
 * What the Book viewer shows at once: the front cover, two facing pages (`first` is the left one's
 * page number, 0 for the inside front cover), one page on a phone (with its number), or the back
 * cover.
 */
export type ViewerView =
  | { kind: "front" }
  | { kind: "spread"; pages: BookPage[]; first: number }
  | { kind: "page"; page: BookPage; number: number }
  | { kind: "back" };

/**
 * A photo book's views in the Book viewer: its front cover, then its pages two at a time as the book
 * opens, page 1 facing the inside front cover, then its back cover.
 */
export function viewerViews(book: PhotoBook): ViewerView[] {
  const spreads = bookViews(unitsInBook(book)).map((view, i): ViewerView => ({
    kind: "spread",
    pages: view.pages,
    first: 2 * i,
  }));
  return [{ kind: "front" }, ...spreads, { kind: "back" }];
}

/**
 * A photo book's views on a phone, one page at a time: its front cover, then each printed page in
 * order with its number, without the blank pages a spread needs, then its back cover.
 */
export function singlePageViews(book: PhotoBook): ViewerView[] {
  const pages = printedPages(unitsInBook(book)).flatMap((page, i): ViewerView[] =>
    isPlaceholder(page) ? [] : [{ kind: "page", page, number: i + 1 }],
  );
  return [{ kind: "front" }, ...pages, { kind: "back" }];
}

/** What a view is called: "Front cover", "Page 1", "Pages 8–9" or "Back cover". */
export function viewLabel(view: ViewerView): string {
  if (view.kind === "front") return "Front cover";
  if (view.kind === "back") return "Back cover";
  if (view.kind === "page") return `Page ${view.number}`;
  const numbers = view.pages.flatMap((page, i) => (isInsideCover(page) ? [] : [view.first + i]));
  return numbers.length === 1 ? `Page ${numbers[0]}` : `Pages ${numbers[0]}–${numbers[1]}`;
}

/** The view the address asks for, as a whole number among count views; 0, the front cover, for any other. */
export function viewAt(view: number | undefined, count: number): number {
  return Number.isInteger(view) && view! >= 0 && view! < count ? view! : 0;
}

/**
 * What's written under each side of a view: a page's number, "Front cover" under the front cover,
 * which sits where a right page does, and "Back cover" under the back cover, where a left page
 * does; null under an inside cover or an empty side.
 */
export function viewSides(view: ViewerView): { left: string | null; right: string | null } {
  if (view.kind === "front") return { left: null, right: "Front cover" };
  if (view.kind === "back") return { left: "Back cover", right: null };
  if (view.kind === "page") {
    // Page 1 and every odd page is a right page, every even one a left page.
    const number = String(view.number);
    return view.number % 2 === 1 ? { left: null, right: number } : { left: number, right: null };
  }
  const [left, right] = view.pages.map((page, i) =>
    page && !isInsideCover(page) ? String(view.first + i) : null,
  );
  return { left: left ?? null, right: right ?? null };
}
