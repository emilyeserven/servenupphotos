import type { ReactNode } from "react";
import { CustomBody } from "@portfolio/components/photo-book/custom-body";
import { GeneratedBody } from "@portfolio/components/photo-book/generated-body";
import { type PageParts, pageName } from "@portfolio/components/photo-book/page-parts";
import type { BookPage, BuiltInLayout, CustomLayout, PageSide } from "@portfolio/lib/photo-book";
import { type GeneratedPage, isGeneratedPage } from "@portfolio/lib/photo-book-generated";
import { customPageLook } from "@portfolio/lib/photo-book-layouts";
import type { IndexEntry } from "@portfolio/lib/photo-book-places-index";
import { cn } from "@portfolio/lib/utils";

/** A page of a photo book to lay out, and what it's drawn with. */
export interface PageLayoutProps {
  page: BookPage;
  /** The page's title, photos and captions, drawn where its layout puts them. */
  parts: PageParts;
  /** The layouts made on the book's Layouts tab, which pages can have besides the built-in ones. */
  layouts: CustomLayout[];
  /** Which side of the open book each page is on, which sets how a custom layout draws it. */
  sides: Map<string, PageSide>;
  /** The side to draw the page on, over the one sides gives, such as in a spread shown on its own. */
  side?: PageSide;
  /** True when the page is drawn for Blurb, so a layout's print offsets add to its margins. */
  printOffsets?: boolean;
  /** The Places Index a generated page shows, with its options; none where no page is generated. */
  placesIndexFor?: (generated: GeneratedPage) => IndexEntry[];
  /** A text page's title, text and photos: typed in on the Photo Book page, or as printed on the portfolio. */
  textBody: (parts: PageParts) => ReactNode;
}

/** The photos and the captions side by side, the photos taking the larger share on their side. */
function Sides(props: {
  left: boolean;
  photos: ReactNode;
  captions: ReactNode;
  className?: string;
}) {
  const { left, photos, captions, className } = props;
  return (
    <div
      className={cn(
        "grid min-h-0 gap-[3%]",
        left ? "grid-cols-[63fr_37fr]" : "grid-cols-[37fr_63fr]",
        className,
      )}
    >
      {left ? photos : captions}
      {left ? captions : photos}
    </div>
  );
}

/** One landscape photo over the page, its title above it and its caption under it. */
function FullBody({ parts }: { parts: PageParts }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[3%]">
      {parts.title}
      {parts.slot(0, "landscape", "flex-1")}
      {parts.caption(0, "h-[18%] shrink-0 items-center")}
    </div>
  );
}

/**
 * One row of three columns: an info column with the page's title and both captions, in the photos'
 * order, then the two portrait photos; mirrored, the photos come first and the info column last.
 */
function VerticalsBody({ parts, left }: { parts: PageParts; left: boolean }) {
  const info = (
    <div key="info" className="flex min-h-0 flex-col justify-center gap-[6%]">
      {parts.title}
      {parts.caption(0)}
      {parts.caption(1)}
    </div>
  );
  const photos = [parts.slot(0, "portrait"), parts.slot(1, "portrait")];
  return (
    <div
      className={cn(
        "grid min-h-0 flex-1 gap-[2%]",
        left ? "grid-cols-[37fr_37fr_26fr]" : "grid-cols-[26fr_37fr_37fr]",
      )}
    >
      {left ? [...photos, info] : [info, ...photos]}
    </div>
  );
}

/**
 * Two landscape photos down one side, each caption beside its own photo, toward the gap between
 * them: the top one low beside its photo, under the page's title, the bottom one at its photo's
 * top, as the printed books have them.
 */
function PairBody({ parts, left }: { parts: PageParts; left: boolean }) {
  return (
    <div className="grid min-h-0 flex-1 grid-rows-2 gap-[2%]">
      {[0, 1].map((i) => (
        <Sides
          key={i}
          left={left}
          photos={parts.slot(i, "landscape")}
          captions={
            i === 0 ? (
              <div className="flex min-h-0 flex-col">
                {parts.title}
                {parts.caption(0, "flex-1 justify-end pb-[12%]")}
              </div>
            ) : (
              parts.caption(1)
            )
          }
        />
      ))}
    </div>
  );
}

/** One of the book's other pages, such as a bio page: only its name, as a placeholder for now. */
function OtherBody({ name }: { name: string }) {
  return (
    <div className="flex flex-1 items-center justify-center rounded-sm border border-dashed border-neutral-700 p-[6%] in-data-[print]:border-transparent text-center text-[4cqw] leading-tight font-bold text-neutral-400 uppercase">
      {name}
    </div>
  );
}

/** How each photo layout draws the page's parts. */
const BODIES: Record<BuiltInLayout, (parts: PageParts) => ReactNode> = {
  full: (parts) => <FullBody parts={parts} />,
  "pair-left": (parts) => <PairBody parts={parts} left />,
  "pair-right": (parts) => <PairBody parts={parts} left={false} />,
  "verticals-left": (parts) => <VerticalsBody parts={parts} left />,
  "verticals-right": (parts) => <VerticalsBody parts={parts} left={false} />,
};

/** A photo page's photos and captions, laid out as its layout, built in or the book's own, says. */
function PhotosBody(props: PageLayoutProps) {
  const { parts } = props;
  const custom = customPageLook(props.layouts, props.page, props.sides, props.side);
  if (custom) return <CustomBody parts={parts} look={custom} print={props.printOffsets === true} />;
  return (BODIES[props.page.layout as BuiltInLayout] ?? BODIES.full)(parts);
}

/**
 * A page's contents, laid out as its layout says: a generated page's (such as the Places Index), an
 * other page's name, a text page's text and photos, or a photo page's photos and captions in its
 * layout, built in or the book's own. The Photo Book page and the portfolio's Book viewer both draw
 * pages with it, each with its own parts.
 */
export function PageLayout(props: PageLayoutProps) {
  const { page, parts, placesIndexFor, textBody } = props;
  if (isGeneratedPage(page)) {
    return <GeneratedBody page={page} placesIndexFor={placesIndexFor} />;
  }
  if (page.layout === "other") return <OtherBody name={pageName(page)} />;
  if (page.layout === "text") return textBody(parts);
  return <PhotosBody {...props} />;
}
