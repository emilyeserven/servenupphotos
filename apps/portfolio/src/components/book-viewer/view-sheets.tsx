import type { ReactNode } from "react";
import { PrintedPage } from "@/components/book-viewer/printed-page";
import { BackCoverPage, FrontCoverPage } from "@portfolio/components/photo-book/book-cover";
import { PageSheet } from "@portfolio/components/photo-book/page-sheet";
import type { ViewerView } from "@portfolio/lib/book-viewer-views";
import { type BookPage, pageAspect } from "@portfolio/lib/photo-book";
import { PORTFOLIO_TITLE_TOP, coverOf } from "@portfolio/lib/photo-book-cover";
import { pageWidthInches } from "@portfolio/lib/photo-book-dpi";
import { isInsideCover, isPlaceholder } from "@portfolio/lib/photo-book-order";
import type { PublishedLook } from "@portfolio/lib/published-book-look";
import { cn } from "@portfolio/lib/utils";

/** The tallest a view is drawn: the screen's height, less room for the page's title, the page numbers and the controls. */
const MAX_HEIGHT = "(100svh - 17rem)";

/** As wide as fits, up to the tallest a view can be, for a box of aspect, its width over its height. */
function fittedWidth(aspect: number): string {
  return `min(100%, calc(${MAX_HEIGHT} * ${aspect}))`;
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

/** A cover on its own, on its side of the open book's frame, the other side left empty. */
function CoverSide(props: { look: PublishedLook; front: boolean }) {
  const { look, front } = props;
  const { book } = look;
  const cover = coverOf(book);
  const widthInches = pageWidthInches(book);
  return (
    <>
      {front && <div className="w-1/2" />}
      <div
        role="img"
        aria-label={front ? "Front cover" : "Back cover"}
        className="w-1/2 shadow-lg"
        style={{ aspectRatio: pageAspect(book) }}
      >
        {front ? (
          <FrontCoverPage cover={cover} widthInches={widthInches} titleTop={PORTFOLIO_TITLE_TOP} />
        ) : (
          <BackCoverPage cover={cover} widthInches={widthInches} />
        )}
      </div>
    </>
  );
}

/**
 * One view of a book, as large as fits on the screen, always in the frame of the open book so
 * nothing under it moves as it turns: two facing pages, or the front cover where a right page goes
 * and the back cover where a left page goes. It's drawn as printed, without the Photo Book page's
 * controls.
 */
export function ViewSheets({ look, view }: { look: PublishedLook; view: ViewerView }) {
  return (
    <div className={cn("flex w-full", view.kind === "spread" && "shadow-lg")}>
      {view.kind === "spread" ? (
        view.pages.map((page, i) => (
          <SpreadSide key={page.id} page={page} look={look} left={i === 0} />
        ))
      ) : (
        <CoverSide look={look} front={view.kind === "front"} />
      )}
    </div>
  );
}

/**
 * The Book viewer's column, as wide as the open book fits on the screen, so the pages, their
 * numbers and the controls under them line up.
 */
export function BookColumn({ look, children }: { look: PublishedLook; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3" style={{ width: fittedWidth(pageAspect(look.book) * 2) }}>
      {children}
    </div>
  );
}
