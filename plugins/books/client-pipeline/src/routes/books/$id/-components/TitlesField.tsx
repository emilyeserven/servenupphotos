import { BookCheckField } from "#routes/books/$id/-components/BookCheckField";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";

/**
 * **Page titles** on a book's Info tab: whether its pages show their titles. Off, no page shows one,
 * whatever its layout says, and the titles typed are kept for turning them back on; a text page's
 * title is its heading, so it still shows.
 */
export function TitlesField(props: { book: PhotoBook; onChange: (book: PhotoBook) => void }) {
  const { book, onChange } = props;
  return (
    <BookCheckField
      legend="Page titles"
      label="Show page titles"
      checked={book.noTitles !== true}
      onChange={(checked) => {
        const { noTitles: _noTitles, ...rest } = book;
        onChange(checked ? rest : { ...book, noTitles: true });
      }}
    >
      Off, no photo page shows its title, whatever its layout says. The titles are kept for turning
      them back on. A layout can leave titles out on its own pages too, on the Layouts tab.
    </BookCheckField>
  );
}
