import type { CSSProperties } from "react";
import type { BlurbSizes } from "@portfolio/lib/photo-book";
import {
  type CoverBox,
  FRONT_INSETS,
  type FullCover,
  coverParts,
  frontBandShare,
} from "@portfolio/lib/photo-book-cover";

/** An inset of the front's as a share of its width, in `cqw`. */
const cqw = (share: number) => `${share * 100}cqw`;

/**
 * The printed books' type: Helvetica, with Noto Sans Arabic for Arabic letters and Noto Sans JP and
 * KR, bundled, for Japanese, Chinese and Korean ones.
 */
const COVER_FONT =
  "font-[Book_Arabic,Helvetica_Neue,Helvetica,Noto_Sans_JP,Noto_Sans_KR,Arial,sans-serif]";

/** Trims a line's box to its capitals' top and its baseline, so it's placed by its letters, as a layout program does. */
const TRIM: CSSProperties = { textBox: "trim-both cap alphabetic" };

/** A part of the cover's sheet placed where it is, in percent of the sheet. */
function boxStyle(box: CoverBox): CSSProperties {
  return {
    position: "absolute",
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
  };
}

interface CoverSheetProps {
  cover: FullCover;
  sizes: BlurbSizes;
  /**
   * Draws dashed lines where Blurb trims the cover and where the spine folds, for the Cover tab's
   * preview only; never printed. They're grey, so they show on the background and on the spine
   * band.
   */
  guides?: boolean;
}

/**
 * The book's whole cover as Blurb prints it, the back, spine and front on one sheet the shape of
 * Blurb's cover PDF, in the style of Serven Up Photos Vol. 3: a plain background running to every
 * edge, a band in the text color over the spine reaching a little into the front and back, the
 * title large and bold in the front's top left, one line a line, the author in its bottom left and
 * the volume in italics in its bottom right, a plain back, and the spine's text down the spine in
 * the background color. The front's words are placed inside its trimmed edges right of the band,
 * sized in shares of that width as Vol. 3's are.
 */
export function CoverSheet({ cover, sizes, guides = false }: CoverSheetProps) {
  const parts = coverParts(sizes);
  return (
    <div
      className={`relative w-full overflow-hidden ${COVER_FONT}`}
      style={{
        aspectRatio: `${sizes.coverWidth} / ${sizes.coverHeight}`,
        background: cover.background,
        color: cover.color,
        printColorAdjust: "exact",
        WebkitPrintColorAdjust: "exact",
      }}
    >
      <div style={{ ...boxStyle(parts.band), background: cover.color }} />
      {guides && <CoverGuides parts={parts} />}
      <div
        style={{ ...boxStyle(parts.spine), containerType: "size", color: cover.background }}
        className="flex items-center justify-center"
      >
        <span
          className="font-bold whitespace-nowrap"
          style={{ writingMode: "vertical-rl", fontSize: "42cqw" }}
        >
          {cover.spine}
        </span>
      </div>
      <div style={{ ...boxStyle(parts.frontWords), containerType: "inline-size" }}>
        <FrontWords cover={cover} />
      </div>
    </div>
  );
}

/**
 * The front cover alone, filling its page, as page 1 of **Save as PDF** draws it, the shape of
 * Vol. 3's first page: the white spine band down its left edge, the background beside it, and the
 * front's words placed in the rest as on the whole cover. widthInches is the page's printed width,
 * which sets the band's share, or null for a size in pixels.
 */
export function FrontCoverPage({
  cover,
  widthInches,
  titleTop = FRONT_INSETS.title,
}: {
  cover: FullCover;
  widthInches: number | null;
  /** How far the title's capitals are below the top, a share of the front's width; Vol. 3's 1% unless given. */
  titleTop?: number;
}) {
  const band = frontBandShare(widthInches);
  return (
    <div
      className={`relative size-full overflow-hidden ${COVER_FONT}`}
      style={{ background: cover.background, color: cover.color }}
    >
      <div
        className="absolute inset-y-0 left-0"
        style={{ width: `${band}%`, background: cover.color }}
      />
      <div
        className="absolute inset-y-0 right-0"
        style={{ left: `${band}%`, containerType: "inline-size" }}
      >
        <FrontWords cover={cover} titleTop={titleTop} />
      </div>
    </div>
  );
}

/**
 * The back cover alone, filling its page, the front cover page mirrored: the spine band down its
 * right edge, where the spine is, and the plain background beside it, with no words, as on the
 * whole cover. widthInches is the page's printed width, which sets the band's share, or null for
 * a size in pixels.
 */
export function BackCoverPage({
  cover,
  widthInches,
}: {
  cover: FullCover;
  widthInches: number | null;
}) {
  return (
    <div className="relative size-full overflow-hidden" style={{ background: cover.background }}>
      <div
        className="absolute inset-y-0 right-0"
        style={{ width: `${frontBandShare(widthInches)}%`, background: cover.color }}
      />
    </div>
  );
}

/**
 * The front's words, sized and placed in shares of the width of the trimmed front right of the
 * spine band, as on Vol. 3's
 * cover: the title's capitals 1% below the top, 8% in, its lines 17.5% tall with 1.2 between
 * them; the author and volume 5.65% tall, their baseline 4.2% above the bottom, the volume 3.5%
 * from the right.
 */
function FrontWords({
  cover,
  titleTop = FRONT_INSETS.title,
}: {
  cover: FullCover;
  titleTop?: number;
}) {
  return (
    <>
      <div
        className="absolute font-bold whitespace-pre-line"
        style={{
          ...TRIM,
          left: cqw(FRONT_INSETS.left),
          right: cqw(FRONT_INSETS.right),
          top: cqw(titleTop),
          fontSize: "17.5cqw",
          lineHeight: 1.2,
        }}
      >
        {cover.title}
      </div>
      <div
        className="absolute flex items-baseline justify-between gap-[4cqw]"
        style={{
          left: cqw(FRONT_INSETS.left),
          right: cqw(FRONT_INSETS.right),
          bottom: cqw(FRONT_INSETS.bottom),
          fontSize: "5.65cqw",
          lineHeight: 1.2,
        }}
      >
        <span style={TRIM}>{cover.author}</span>
        <span className="italic" style={TRIM}>
          {cover.volume}
        </span>
      </div>
    </>
  );
}

/** Dashed lines where Blurb trims the cover's edges and where the spine folds. */
function CoverGuides({ parts }: { parts: ReturnType<typeof coverParts> }) {
  const trim = parts.frontTrim;
  const lines: CoverBox[] = [
    {
      left: 100 - trim.left - trim.width,
      top: trim.top,
      width: 2 * (trim.left + trim.width) - 100,
      height: trim.height,
    },
    parts.spine,
  ];
  return lines.map((box, i) => (
    <div
      key={i}
      aria-hidden
      className="pointer-events-none absolute border border-dashed border-neutral-500"
      style={boxStyle(box)}
    />
  ));
}
