import type { PageParts } from "#utils/page-parts";
import type { BookPage, CustomLayout, PhotoBook } from "#utils/photo-book";
import type { GeneratedPage } from "#utils/photo-book-generated";
import committedBooks from "@servenup/photo-data/books/BOOKS.json";

// A photo book for the Photo Books plugin's Storybook stories of its shared parts
// (docs/storybook.md): the committed BOOKS.json's first book, with its pages drawn as gray places.

/** The committed photo book, Serven Up Photos Vol. 5. */
export const storyBook = (committedBooks as unknown as PhotoBook[])[0]!;

/** The book's first layout made on its Layouts tab. */
export const storyLayout: CustomLayout = storyBook.layouts![0]!;

/** The book's first page with a layout of its own. */
export const storyCustomPage: BookPage = storyBook.pages.find((page) =>
  page.layout.startsWith("custom-"),
)!;

/** The book's text page, its Afterword. */
export const storyTextPage: BookPage = storyBook.pages.find((page) => page.layout === "text")!;

/** The book's generated page, its Places Index. */
export const storyGeneratedPage = storyBook.pages.find((page) => page.generated) as BookPage & {
  generated: GeneratedPage;
};

/** A page's parts drawn as gray places with sample captions, for the layouts to arrange. */
export const storyParts: PageParts = {
  title: "Kyoto in the rain",
  slot: (i, _shape, className) => (
    <div
      key={`slot-${i}`}
      className={`bg-neutral-600 size-full ${className ?? ""}`}
      aria-label={`Photo ${i + 1}`}
    />
  ),
  caption: (i, className) => (
    <p key={`caption-${i}`} className={`text-xs ${className ?? ""}`}>
      <b>Photo {i + 1}</b> Gion, Kyoto, Japan
    </p>
  ),
};
