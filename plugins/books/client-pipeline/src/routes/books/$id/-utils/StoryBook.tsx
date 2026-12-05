import { type ReactNode, useMemo, useState } from "react";
import { photoBooks } from "#queries/photo-books";
import { useBookLook } from "#routes/books/$id/-hooks/use-book-look";
import { usePickerLayouts } from "#routes/books/$id/-hooks/use-picker-layouts";
import { useBookTemplate } from "#routes/books/$id/-utils/book-captions";
import type { PageLook } from "#routes/books/$id/-utils/page-actions";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import type { LayoutChoice } from "@servenup/books-shared/src/utils/photo-book-layouts";
import {
  type BookUnit,
  type BookView,
  bookUnits,
  bookViews,
  unitsInBook,
} from "@servenup/books-shared/src/utils/photo-book-order";
import { DecidedPhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

// A photo book for the Photo Books plugin's Storybook stories of the Photo Book page
// (docs/storybook.md): the sample book, drawn as the page draws it, its changes kept in the story
// instead of saved.

/** What the stories get: the book and everything a tab draws it with. */
export interface StoryBookParts {
  book: PhotoBook;
  update: (book: PhotoBook) => void;
  look: PageLook;
  data: CombinedData;
  photos: SocialPhoto[];
  templates: ReturnType<typeof useBookTemplate>["templates"];
  template: ReturnType<typeof useBookTemplate>["template"];
  /** Every page and spread made for the book. */
  units: BookUnit[];
  /** The pages and spreads in the book, in order. */
  used: BookUnit[];
  /** The book as it opens, two facing pages at a time. */
  views: BookView[];
  /** The layouts a page can pick from. */
  layouts: LayoutChoice[];
}

/** Draws `children` with the sample book, once the combined lists and photo files are read. */
export function StoryBook({ children }: { children: (book: StoryBookParts) => ReactNode }) {
  const { data } = useCombinedData();
  if (!data) return null;
  const books = photoBooks(data);
  const book = books.find((b) => b.id === "sample-book") ?? books[0];
  if (!book) return null;
  return (
    <DecidedPhotoFiles>
      {(photos) => (
        <Drawn saved={book} data={data} photos={photos}>
          {children}
        </Drawn>
      )}
    </DecidedPhotoFiles>
  );
}

/** The book with its look, changed in place by `update`. */
function Drawn(props: {
  saved: PhotoBook;
  data: CombinedData;
  photos: SocialPhoto[];
  children: (book: StoryBookParts) => ReactNode;
}) {
  const { data, photos } = props;
  const [book, update] = useState(props.saved);
  const byPath = useMemo(() => new Map(photos.map((p) => [p.path, p])), [photos]);
  const { templates, template } = useBookTemplate(book);
  const look = useBookLook(book, byPath, template, true);
  const layouts = usePickerLayouts(book)();
  const used = unitsInBook(book);
  return props.children({
    book,
    update,
    look,
    data,
    photos,
    templates,
    template,
    units: bookUnits(book),
    used,
    views: bookViews(used),
    layouts,
  });
}
