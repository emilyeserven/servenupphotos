import { type BookPage, type PhotoBook } from "@portfolio/lib/photo-book";
import { bookViews, isInsideCover, unitsInBook } from "@portfolio/lib/photo-book-order";

/**
 * What the Book viewer shows at once: the front cover, two facing pages (`first` is the left one's
 * page number, 0 for the inside front cover), or the whole cover, back, spine and front.
 */
export type ViewerView =
  | { kind: "front" }
  | { kind: "spread"; pages: BookPage[]; first: number }
  | { kind: "cover" };

/**
 * A photo book's views in the Book viewer: its front cover, then its pages two at a time as the book
 * opens, page 1 facing the inside front cover, then its whole cover.
 */
export function viewerViews(book: PhotoBook): ViewerView[] {
  const spreads = bookViews(unitsInBook(book)).map((view, i): ViewerView => ({
    kind: "spread",
    pages: view.pages,
    first: 2 * i,
  }));
  return [{ kind: "front" }, ...spreads, { kind: "cover" }];
}

/** What a view is called under it: "Front cover", "Page 1", "Pages 8–9" or "Cover". */
export function viewLabel(view: ViewerView): string {
  if (view.kind === "front") return "Front cover";
  if (view.kind === "cover") return "Cover";
  const numbers = view.pages.flatMap((page, i) => (isInsideCover(page) ? [] : [view.first + i]));
  return numbers.length === 1 ? `Page ${numbers[0]}` : `Pages ${numbers[0]}–${numbers[1]}`;
}

/** The view the address asks for, as a whole number among count views; 0, the front cover, for any other. */
export function viewAt(view: number | undefined, count: number): number {
  return Number.isInteger(view) && view! >= 0 && view! < count ? view! : 0;
}
