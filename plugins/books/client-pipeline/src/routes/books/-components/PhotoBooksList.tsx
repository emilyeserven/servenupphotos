import { Link, useNavigate } from "@tanstack/react-router";
import { DownloadIcon, ImportIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { NewBookForm } from "#components/BookSettings";
import { photoBooks } from "#queries/photo-books";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import { bookPages, photosInBook } from "@servenup/books-shared/src/utils/photo-book-order";
import { LlmOnly } from "@servenup/client-pipeline/src/components/llm-gate";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { bookAlbums } from "@servenup/client-pipeline/src/utils/book-album-photos";
import type { BookAlbum } from "@servenup/client-pipeline/src/utils/photo-book-album";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

/**
 * The Photo Books page's content: every photo book, each linking to its own page and, when it has
 * one, to where it downloads from on Google Drive, and New book.
 */
export function PhotoBooksList() {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the photo books…">
      {(data) => <Books data={data} />}
    </QueryResult>
  );
}

function Books({ data }: { data: CombinedData }) {
  const books = photoBooks(data);
  const albums = bookAlbums(data);
  const navigate = useNavigate();
  const [naming, setNaming] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <div>
        {naming ? (
          <NewBookForm
            books={books}
            onCancel={() => setNaming(false)}
            onMade={(id) => void navigate({ to: "/books/$id", params: { id } })}
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setNaming(true)}>
              <PlusIcon />
              New book
            </Button>
            <LlmOnly>
              <Button variant="outline" size="sm" asChild>
                <Link to="/books/import">
                  <ImportIcon />
                  Import Book
                </Link>
              </Button>
            </LlmOnly>
          </div>
        )}
      </div>
      {books.length === 0 && <EmptyNote>No photo books yet.</EmptyNote>}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <li key={book.id} className="flex flex-col gap-1">
            <BookCard book={book} albums={albums} />
            {book.driveLink && (
              <a
                href={book.driveLink}
                target="_blank"
                rel="noreferrer"
                className="text-muted-foreground hover:text-foreground flex items-center gap-1 self-start px-1 text-xs underline underline-offset-4"
              >
                <DownloadIcon className="size-3" aria-hidden />
                Download from Google Drive
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Photos from Korea", or a note that no album is picked yet. */
function albumText(book: PhotoBook, albums: BookAlbum[]): string {
  if (!book.album) return "No album picked yet";
  const album = albums.find((a) => a.id === book.album);
  return `Photos from ${album?.name || book.album}`;
}

/** "3 pages · 5 photos" in the book, with how many more pages could be used when there are some. */
function pagesText(book: PhotoBook): string {
  const kept = bookPages(book).length;
  const spare = book.pages.length - kept;
  const pages = `${count(kept, "page")}${spare > 0 ? ` (${spare} more not in it)` : ""}`;
  return `${pages} · ${count(photosInBook(book).size, "photo")}`;
}

/** One photo book on the list: its name, album, and the pages and photos in it, linking to its page. */
function BookCard({ book, albums }: { book: PhotoBook; albums: BookAlbum[] }) {
  return (
    <Link
      to="/books/$id"
      params={{ id: book.id }}
      className="hover:ring-ring block flex-1 rounded-xl hover:ring-2"
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{book.name}</CardTitle>
          <CardDescription className="flex flex-col gap-0.5">
            <span>{albumText(book, albums)}</span>
            <span>{pagesText(book)}</span>
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
