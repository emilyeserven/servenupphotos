import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { publishedBooks } from "virtual:published-books";
import { SiteHomeLink } from "@/components/site-home-link";
import { count } from "@/lib/words";
import { EmptyNote } from "@portfolio/components/empty-note";
import { FrontCoverPage } from "@portfolio/components/photo-book/book-cover";
import { type PhotoBook, pageAspect } from "@portfolio/lib/photo-book";
<<<<<<< HEAD
import { PORTFOLIO_TITLE_TOP, coverOf } from "@portfolio/lib/photo-book-cover";
=======
import { coverOf } from "@portfolio/lib/photo-book-cover";
>>>>>>> 483d4dd2d226239b5d452c916bc7618d4767b7fe
import { pageWidthInches } from "@portfolio/lib/photo-book-dpi";
import { printedPages, unitsInBook } from "@portfolio/lib/photo-book-order";

export const Route = createFileRoute("/books/")({
  component: BooksView,
});

/** Every photo book on the portfolio, newest first, each its front cover linked to its viewer. */
function BooksView() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-16 sm:px-6">
      <header>
        <SiteHomeLink className="mb-1" />
        <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight">
          <BookOpen className="size-8 text-muted-foreground" aria-hidden />
          Books
        </h1>
        <p className="mt-2 text-muted-foreground">
          The photo books, cover to cover. Open one to leaf through its pages.
        </p>
      </header>
      {publishedBooks.length === 0 && <EmptyNote>No books are on the portfolio yet.</EmptyNote>}
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {publishedBooks.map(({ book }) => (
          <li key={book.id}>
            <BookCard book={book as unknown as PhotoBook} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A book's front cover, its name and how many pages it has, linked to its Book viewer. */
function BookCard({ book }: { book: PhotoBook }) {
  return (
    <Link to="/books/$id" params={{ id: book.id }} className="group flex flex-col gap-2">
      <div
        role="img"
        aria-label={`${book.name}'s front cover`}
        style={{ aspectRatio: pageAspect(book) }}
        className="w-full shadow-md ring-1 ring-border transition-shadow group-hover:shadow-xl"
      >
<<<<<<< HEAD
        <FrontCoverPage
          cover={coverOf(book)}
          widthInches={pageWidthInches(book)}
          titleTop={PORTFOLIO_TITLE_TOP}
        />
=======
        <FrontCoverPage cover={coverOf(book)} widthInches={pageWidthInches(book)} />
>>>>>>> 483d4dd2d226239b5d452c916bc7618d4767b7fe
      </div>
      <span className="font-medium group-hover:underline">{book.name}</span>
      <span className="text-sm text-muted-foreground">
        {count(printedPages(unitsInBook(book)).length, "page")}
      </span>
    </Link>
  );
}
