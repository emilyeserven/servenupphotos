import { BookCheckField } from "#routes/books/$id/-components/BookCheckField";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import {
  isOnPortfolio,
  setOnPortfolio,
} from "@servenup/books-shared/src/utils/photo-book-portfolio";

/**
 * **Portfolio** on a book's Info tab: **Show on portfolio**, which puts the book on the portfolio's
 * Books page once committed, drawn there from this book as the Book tab draws it.
 */
export function PortfolioField(props: { book: PhotoBook; onChange: (book: PhotoBook) => void }) {
  const { book, onChange } = props;
  return (
    <BookCheckField
      legend="Portfolio"
      label="Show on portfolio"
      checked={isOnPortfolio(book)}
      onChange={(checked) => onChange(setOnPortfolio(book, checked))}
    >
      Once committed, the portfolio&apos;s Books page shows the book, cover to cover, drawn from it
      as the Book tab draws it, with its captions, text pages and Places Index. Changes to the book
      show there with the next Commit.
    </BookCheckField>
  );
}
