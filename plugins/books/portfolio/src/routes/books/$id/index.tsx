import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useCallback, useMemo } from "react";
import { publishedBooks } from "virtual:published-books";
import { BookViewer } from "#routes/books/$id/-components/BookViewer";
import { singlePageViews, viewAt, viewerViews } from "#routes/books/$id/-utils/book-viewer-views";
import { publishedLook } from "#routes/books/$id/-utils/published-book-look";
import { type PublishedBookFile } from "#utils/published-book-files";
import { SiteHomeLink } from "@servenup/portfolio/src/components/site-home-link";
import { parseShownPhoto, type ShownPhotoSearch } from "@servenup/portfolio/src/utils/shown-photo";
import { useMediaQuery } from "@servenup/portfolio/src/utils/use-media-query";

/**
 * The Book viewer's address: which view it shows, 0 (the front cover) when left out, and the photo
 * open larger in the photo viewer, by its ID, while one is.
 */
interface BookSearch extends ShownPhotoSearch {
  view?: number;
}

export const Route = createFileRoute("/books/$id/")({
  validateSearch: (search: Record<string, unknown>): BookSearch => ({
    ...(search.view === undefined ? {} : { view: Number(search.view) }),
    ...parseShownPhoto(search),
  }),
  component: BookPage,
});

/**
 * One photo book's page: its name, then the book leafed through in the Book viewer, on an
 * off-white backdrop in light mode and an off-black one in dark mode, as a table under a book.
 */
function BookPage() {
  const { id } = Route.useParams();
  const { view, photo } = Route.useSearch();
  const navigate = Route.useNavigate();
  const file = publishedBooks.find((b) => b.book.id === id);
  const onGo = useCallback(
    (at: number, open?: number) =>
      void navigate({
        search: {
          ...(at === 0 ? {} : { view: at }),
          ...(open === undefined ? {} : { photo: open }),
        },
        replace: true,
      }),
    [navigate],
  );
  return (
    <div className="flex min-h-svh w-full flex-col gap-6 bg-[#f4f1ea] px-4 py-10 sm:px-6 dark:bg-[#1b1a18]">
      <header className="mx-auto w-full max-w-5xl">
        <SiteHomeLink className="mb-2 block w-fit" />
        <Link
          to="/books"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Books
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          {file?.book.name ?? "No book"}
        </h1>
      </header>
      {file ? (
        <OpenBook file={file} view={view} photo={photo} onGo={onGo} />
      ) : (
        <p className="mx-auto w-full max-w-5xl text-muted-foreground">
          There's no book with the ID {id} on the portfolio.
        </p>
      )}
    </div>
  );
}

/** A screen as narrow as a phone's, below Tailwind's `sm`, where the book is shown one page at a time. */
const PHONE = "(max-width: 639px)";

/**
 * The book in the Book viewer, open at the address's view, with the address's photo open larger
 * over it: two pages at a time, or one on a phone.
 */
function OpenBook(props: {
  file: PublishedBookFile;
  view: number | undefined;
  photo: number | undefined;
  onGo: (at: number, photo?: number) => void;
}) {
  const { file, view, photo, onGo } = props;
  const look = useMemo(() => publishedLook(file), [file]);
  const single = useMediaQuery(PHONE);
  const views = useMemo(
    () => (single ? singlePageViews(look.book) : viewerViews(look.book)),
    [look, single],
  );
  return (
    <BookViewer
      look={look}
      views={views}
      single={single}
      at={viewAt(view, views.length)}
      photo={photo}
      onGo={onGo}
    />
  );
}
