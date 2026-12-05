import { createFileRoute, type LinkOptions, useParams } from "@tanstack/react-router";
import { photoBooks } from "#queries/photo-books";
import { BOOK_PARTS, bookPart } from "#routes/books/$id/-components/BookEditor";
import { PhotoBookPage } from "#routes/books/$id/-components/PhotoBookPage";
import type { RouteCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

/** Publish › Photo Books › the book's name (its ID until the books are read) › the tab open. */
const PhotoBookCrumbs: RouteCrumbs = ({ children }) => {
  const { id, part } = useParams({ from: "/books/$id/$part" });
  const combined = useCombinedData();
  const book = photoBooks(combined.data).find((b) => b.id === id);
  return children([
    { title: "Publish" },
    { title: "Photo Books", link: { to: "/books" } as LinkOptions },
    { title: book?.name || id, link: { to: "/books/$id", params: { id } } as LinkOptions },
    { title: BOOK_PARTS[bookPart(part)] },
  ]);
};

export const Route = createFileRoute("/books/$id/$part")({
  component: PhotoBookRoute,
  staticData: { wide: true, crumbs: PhotoBookCrumbs },
});

function PhotoBookRoute() {
  const { id, part } = Route.useParams();
  return <PhotoBookPage id={id} part={bookPart(part)} />;
}
