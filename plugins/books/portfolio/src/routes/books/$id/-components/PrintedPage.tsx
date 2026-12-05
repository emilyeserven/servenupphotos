import { BookPhoto } from "#routes/books/$id/-components/BookPhoto";
import type { PublishedLook } from "#routes/books/$id/-utils/published-book-look";
import { PrintedCaption } from "@servenup/books-shared/src/components/CaptionTitle";
import { PageLayout } from "@servenup/books-shared/src/components/PageLayout";
import { PageSheet } from "@servenup/books-shared/src/components/PageSheet";
import { PrintedText, TextLayout } from "@servenup/books-shared/src/components/TextLayout";
import type { PageParts } from "@servenup/books-shared/src/utils/page-parts";
import {
  type BookPage,
  type PageSide,
  pageAspect,
} from "@servenup/books-shared/src/utils/photo-book";
import { textOf } from "@servenup/shared/utils/values";

/** The page's title as printed, bold capitals over its top photo; nothing for a page without one. */
function PrintedTitle({ page, look }: { page: BookPage; look: PublishedLook }) {
  if (page.title === null || (look.book.noTitles === true && page.layout !== "text")) return null;
  return (
    <div className="h-[1lh] w-full shrink-0 truncate text-[4.4cqw] leading-none font-bold uppercase">
      {page.title}
    </div>
  );
}

/** The page's title, photos and captions, as printed. */
function printedParts(page: BookPage, look: PublishedLook): PageParts {
  return {
    title: <PrintedTitle page={page} look={look} />,
    slot: (i, shape, className) => {
      const slot = page.slots[i];
      if (!slot) return null;
      const photo = look.photo(slot.photo);
      return (
        <BookPhoto
          key={`photo-${i}`}
          photo={photo}
          alt={textOf(photo?.title)}
          shape={shape}
          className={className}
        />
      );
    },
    caption: (i, className) => {
      const slot = page.slots[i];
      if (!slot) return null;
      return (
        <PrintedCaption key={`caption-${i}`} text={look.captionFor(slot)} className={className} />
      );
    },
  };
}

/** One page of a book on the portfolio, drawn as **Save as PDF** prints it, on the side it's on. */
export function PrintedPage(props: { page: BookPage; look: PublishedLook; side: PageSide }) {
  const { page, look, side } = props;
  return (
    <PageSheet aspect={pageAspect(look.book)}>
      <PageLayout
        page={page}
        parts={printedParts(page, look)}
        layouts={look.book.layouts ?? []}
        sides={look.sides}
        side={side}
        placesIndexFor={look.placesIndexFor}
        textBody={(parts) => (
          <TextLayout parts={parts} page={page} text={<PrintedText page={page} />} />
        )}
      />
    </PageSheet>
  );
}
