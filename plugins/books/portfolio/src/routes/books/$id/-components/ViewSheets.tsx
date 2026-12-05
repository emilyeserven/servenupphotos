import type { CSSProperties, ReactNode } from "react";
import { PrintedPage } from "#routes/books/$id/-components/PrintedPage";
import type { ViewerView } from "#routes/books/$id/-utils/book-viewer-views";
import type { PublishedLook } from "#routes/books/$id/-utils/published-book-look";
import { BackCoverPage, FrontCoverPage } from "@servenup/books-shared/src/components/CoverSheet";
import { PageSheet } from "@servenup/books-shared/src/components/PageSheet";
import { type BookPage, pageAspect } from "@servenup/books-shared/src/utils/photo-book";
import { PORTFOLIO_TITLE_TOP, coverOf } from "@servenup/books-shared/src/utils/photo-book-cover";
import { pageWidthInches } from "@servenup/books-shared/src/utils/photo-book-dpi";
import { isInsideCover, isPlaceholder } from "@servenup/books-shared/src/utils/photo-book-order";
import { cn } from "@servenup/shared/utils/utils";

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

/** A cover in its box, as wide as half the open book's frame, or the whole frame on a phone (single). */
function CoverBox(props: { label: string; single: boolean; children: ReactNode }) {
  const { label, single, children } = props;
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("aspect-(--page-aspect) shadow-lg", single ? "w-full" : "w-1/2")}
    >
      {children}
    </div>
  );
}

/** The front cover on its own, where a right page goes, the left side left empty; on a phone, the whole frame. */
function FrontSide({ look, single }: { look: PublishedLook; single: boolean }) {
  const { book } = look;
  return (
    <>
      {!single && <div className="w-1/2" />}
      <CoverBox label="Front cover" single={single}>
        <FrontCoverPage
          cover={coverOf(book)}
          widthInches={pageWidthInches(book)}
          titleTop={PORTFOLIO_TITLE_TOP}
        />
      </CoverBox>
    </>
  );
}

/** The back cover on its own, where a left page goes; on a phone, the whole frame. */
function BackSide({ look, single }: { look: PublishedLook; single: boolean }) {
  const { book } = look;
  return (
    <CoverBox label="Back cover" single={single}>
      <BackCoverPage cover={coverOf(book)} widthInches={pageWidthInches(book)} />
    </CoverBox>
  );
}

/** One page alone, as a phone shows the book, on the side of the open book it's on. */
function SinglePage(props: { look: PublishedLook; page: BookPage; number: number }) {
  const { look, page, number } = props;
  return (
    <div className="w-full shadow-lg">
      <PrintedPage page={page} look={look} side={number % 2 === 1 ? "right" : "left"} />
    </div>
  );
}

interface ViewSheetsProps {
  look: PublishedLook;
  view: ViewerView;
  /** True on a phone, where the book is shown one page at a time, each filling the frame. */
  single: boolean;
}

/**
 * One view of a book, as large as fits on the screen, always in the same frame so nothing under
 * it moves as it turns: two facing pages, or the front cover where a right page goes and the back
 * cover where a left page goes; on a phone, one page or cover filling the frame. It's drawn as
 * printed, without the Photo Book page's controls.
 */
export function ViewSheets({ look, view, single }: ViewSheetsProps) {
  return (
    <div
      className={cn("flex w-full", view.kind === "spread" && "shadow-lg")}
      style={{ "--page-aspect": pageAspect(look.book) } as CSSProperties}
    >
      <ViewBody look={look} view={view} single={single} />
    </div>
  );
}

/** What's in the frame of ViewSheets. */
function ViewBody({ look, view, single }: ViewSheetsProps) {
  if (view.kind === "page") return <SinglePage look={look} page={view.page} number={view.number} />;
  if (view.kind === "spread") {
    return view.pages.map((page, i) => (
      <SpreadSide key={page.id} page={page} look={look} left={i === 0} />
    ));
  }
  return view.kind === "front" ? (
    <FrontSide look={look} single={single} />
  ) : (
    <BackSide look={look} single={single} />
  );
}

/**
 * The Book viewer's column, as wide as the open book fits on the screen (one page, on a phone), so
 * the pages, their numbers and the controls under them line up.
 */
export function BookColumn(props: { look: PublishedLook; single: boolean; children: ReactNode }) {
  const { look, single, children } = props;
  const aspect = pageAspect(look.book) * (single ? 1 : 2);
  return (
    <div className="flex flex-col gap-3" style={{ width: fittedWidth(aspect) }}>
      {children}
    </div>
  );
}
