import { useMemo } from "react";
import { usePhotoFields } from "#routes/books/$id/-utils/book-captions";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import type { GeneratedPage } from "@servenup/books-shared/src/utils/photo-book-generated";
import { bookSlots } from "@servenup/books-shared/src/utils/photo-book-order";
import {
  type IndexEntry,
  placesIndex,
} from "@servenup/books-shared/src/utils/photo-book-places-index";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { captionLists } from "@servenup/shared/utils/caption-template";

/**
 * The Places Index a generated page shows, from the photos on the pages in the book, in its order,
 * each with its changes not committed yet, so the page is current every time it's drawn.
 */
export function usePlacesIndexFor(
  book: PhotoBook,
  photos: Map<string, SocialPhoto>,
): (generated: GeneratedPage) => IndexEntry[] {
  const { data } = useCombinedData();
  const lists = useMemo(() => captionLists(data), [data]);
  const fieldsOf = usePhotoFields();
  const fields = bookSlots(book).flatMap(({ slot }) => {
    const photo = photos.get(slot.photo);
    return photo ? [fieldsOf(photo)] : [];
  });
  return (generated) => placesIndex(fields, lists, generated);
}
