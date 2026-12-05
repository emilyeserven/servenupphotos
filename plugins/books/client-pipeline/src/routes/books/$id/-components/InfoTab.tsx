import { useMemo } from "react";
import { BookSettings, DeleteBookButton } from "#components/BookSettings";
import { BlurbSizesField } from "#routes/books/$id/-components/BlurbSizesField";
import { BudgetFields } from "#routes/books/$id/-components/BudgetFields";
import { CameraNamesField } from "#routes/books/$id/-components/CameraNamesField";
import { CaptionTitlesField } from "#routes/books/$id/-components/CaptionTitlesField";
import { DriveLinkField } from "#routes/books/$id/-components/DriveLinkField";
import { LensPrefixesField } from "#routes/books/$id/-components/LensPrefixesField";
import { PortfolioField } from "#routes/books/$id/-components/PortfolioField";
import { RefreshCaptions } from "#routes/books/$id/-components/RefreshCaptions";
import { SizeFields } from "#routes/books/$id/-components/SizeFields";
import { TitlesField } from "#routes/books/$id/-components/TitlesField";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import { bookAlbums } from "@servenup/client-pipeline/src/utils/book-album-photos";
import type { CaptionTemplate } from "@servenup/shared/utils/caption-place-form";

interface InfoTabProps {
  book: PhotoBook;
  update: (book: PhotoBook) => void;
  data: CombinedData;
  /** Every photo, for the cameras and lenses of the ones on the book's pages. */
  photos: SocialPhoto[];
  templates: CaptionTemplate[];
  /** The template the captions are filled in with now. */
  template: CaptionTemplate | undefined;
  onRemoved: () => void;
}

/**
 * A book's Info tab: its name, the album its photos come from, its caption template, its Google Drive link, Refresh all
 * captions, whether its captions have titles, its camera and lens names, its page size, its page budget, Blurb's sizes, whether its pages show
 * titles, and Remove book.
 */
export function InfoTab(props: InfoTabProps) {
  const { book, update, data, photos, templates, template, onRemoved } = props;
  const albums = useMemo(() => bookAlbums(data), [data]);
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <BookSettings
        book={book}
        albums={albums}
        templates={templates}
        template={template}
        onChange={update}
      />
      <DriveLinkField book={book} onChange={update} />
      <RefreshCaptions book={book} onChange={update} />
      <CaptionTitlesField book={book} onChange={update} />
      <CameraNamesField book={book} photos={photos} onChange={update} />
      <LensPrefixesField book={book} photos={photos} onChange={update} />
      <SizeFields book={book} onChange={update} />
      <BudgetFields book={book} onChange={update} />
      <BlurbSizesField book={book} onChange={update} />
      <TitlesField book={book} onChange={update} />
      <PortfolioField book={book} onChange={update} />
      <div>
        <DeleteBookButton book={book} onDeleted={onRemoved} />
      </div>
    </div>
  );
}
