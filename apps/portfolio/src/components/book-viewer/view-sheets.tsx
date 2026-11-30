import { PrintedPage } from "@/components/book-viewer/printed-page";
import { BackCoverPage, FrontCoverPage } from "@portfolio/components/photo-book/book-cover";
import { PageSheet } from "@portfolio/components/photo-book/page-sheet";
import type { ViewerView } from "@portfolio/lib/book-viewer-views";
import { type BookPage, pageAspect } from "@portfolio/lib/photo-book";
<<<<<<< HEAD
import { PORTFOLIO_TITLE_TOP, coverOf } from "@portfolio/lib/photo-book-cover";
=======
import { coverOf } from "@portfolio/lib/photo-book-cover";
>>>>>>> 483d4dd2d226239b5d452c916bc7618d4767b7fe
import { pageWidthInches } from "@portfolio/lib/photo-book-dpi";
import { isInsideCover, isPlaceholder } from "@portfolio/lib/photo-book-order";
import type { PublishedLook } from "@portfolio/lib/published-book-look";

/** The tallest a view is drawn: the screen's height, less room for the page's title and the controls. */
const MAX_HEIGHT = "(100svh - 14rem)";

/** A box as wide as fits, up to the tallest a view can be, keeping aspect, its width over its height. */
function fitted(aspect: number) {
  return { aspectRatio: aspect, width: `min(100%, calc(${MAX_HEIGHT} * ${aspect}))` };
}

/** One side of a spread: a page of the book, a blank page, or the inside cover in grey. */
function SpreadSide({ page, look, left }: { page: BookPage; look: PublishedLook; left: boolean }) {
  if (isInsideCover(page)) {
    return (
      <div
        role="img"
        aria-label={page.name}
        className="w-1/2 self-stretch bg-neutral-200 dark:bg-neutral-700"
      />
    );
  }
  return (
    <div className="w-1/2">
      {isPlaceholder(page) ? (
        <PageSheet aspect={pageAspect(look.book)}>{null}</PageSheet>
      ) : (
        <PrintedPage page={page} look={look} side={left ? "left" : "right"} />
      )}
    </div>
  );
}

/**
 * One view of a book, as large as fits on the screen: its front cover, two facing pages, or its
 * back cover. It's drawn as printed, without the Photo Book page's controls.
 */
export function ViewSheets({ look, view }: { look: PublishedLook; view: ViewerView }) {
  const { book } = look;
  if (view.kind === "spread") {
    return (
      <div className="flex shadow-lg" style={fitted(pageAspect(book) * 2)}>
        {view.pages.map((page, i) => (
          <SpreadSide key={page.id} page={page} look={look} left={i === 0} />
        ))}
      </div>
    );
  }
  if (view.kind === "front") {
    return (
      <div
        role="img"
        aria-label="Front cover"
        className="shadow-lg"
        style={fitted(pageAspect(book))}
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
    );
  }
  return (
    <div role="img" aria-label="Back cover" className="shadow-lg" style={fitted(pageAspect(book))}>
      <BackCoverPage cover={coverOf(book)} widthInches={pageWidthInches(book)} />
    </div>
  );
}
