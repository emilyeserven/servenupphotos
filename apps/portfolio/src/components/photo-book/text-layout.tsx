import type { ReactNode } from "react";
import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import type { PageParts } from "@portfolio/components/photo-book/page-parts";
import type { BookPage, TextSide } from "@portfolio/lib/photo-book";
import { textColumns, textPlace } from "@portfolio/lib/photo-book-text";
import { sidePhotoColumns } from "@portfolio/lib/photo-book-text";
import { cn } from "@portfolio/lib/utils";

/** Keeps each line break written. */
export const MARKDOWN_PLUGINS = [remarkBreaks];

/**
 * How a text page's Markdown looks: white on the page's black, sized with the page, so it prints as
 * it shows at any size.
 */
export const TEXT_CLASSES = [
  "text-[1.9cqw] leading-[1.45] break-words [&>*:first-child]:mt-0",
  "[&_p]:mb-[0.8em] [&_ul]:mb-[0.8em] [&_ul]:list-disc [&_ul]:pl-[1.2em] [&_ol]:mb-[0.8em] [&_ol]:list-decimal [&_ol]:pl-[1.2em]",
  "[&_h1]:mb-[0.4em] [&_h1]:text-[1.6em] [&_h1]:font-bold [&_h2]:mb-[0.4em] [&_h2]:text-[1.3em] [&_h2]:font-bold [&_h3]:mb-[0.3em] [&_h3]:font-bold",
  "[&_h1]:break-after-avoid [&_h2]:break-after-avoid [&_h3]:break-after-avoid [&_li]:break-inside-avoid",
  "[&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-neutral-500 [&_blockquote]:pl-[0.8em] [&_blockquote]:italic [&_hr]:my-[0.8em] [&_hr]:border-neutral-600",
  "[&_code]:font-mono [&_strong]:font-bold [&_em]:italic",
].join(" ");

/** A text page's photos, each caption under its photo, in a grid of columns and rows. */
function TextPagePhotos(props: {
  parts: PageParts;
  count: number;
  columns: number;
  className: string;
}) {
  const { parts, count, columns, className } = props;
  const rows = Math.ceil(count / columns);
  return (
    <div
      className={cn("grid gap-[2%]", className)}
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex min-h-0 min-w-0 flex-col gap-[3%]">
          {parts.slot(i, "fill", "min-h-0 flex-1")}
          {parts.caption(i, "shrink-0")}
        </div>
      ))}
    </div>
  );
}

/** A text page's title and text above its photos, which sit in a row. */
function TextAbove(props: { parts: PageParts; text: ReactNode; photos: number }) {
  const { parts, text, photos } = props;
  return (
    <>
      {parts.title}
      {text}
      {photos > 0 && (
        <TextPagePhotos
          parts={parts}
          count={photos}
          columns={photos}
          className="h-[42%] shrink-0"
        />
      )}
    </>
  );
}

/** A text page's title and text beside its photos, which sit in one column, or two for 3 or 4. */
function TextBeside(props: { parts: PageParts; text: ReactNode; photos: number; side: TextSide }) {
  const { parts, text, photos, side } = props;
  const columns = sidePhotoColumns(photos);
  return (
    <div className={cn("flex min-h-0 flex-1 gap-[4%]", side === "right" && "flex-row-reverse")}>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-[3%]">
        {parts.title}
        {text}
      </div>
      <TextPagePhotos
        parts={parts}
        count={photos}
        columns={columns}
        className={cn("shrink-0", columns > 1 ? "w-[55%]" : "w-[42%]")}
      />
    </div>
  );
}

/**
 * A text page's title, text and photos: the text above its photos, which sit in a row, or beside
 * them on the left or right. text is the page's text as drawn: typed in on the Photo Book page, or
 * as printed (see PrintedText).
 */
export function TextLayout(props: { parts: PageParts; page: BookPage; text: ReactNode }) {
  const { parts, page, text } = props;
  const photos = page.slots.length;
  const place = photos > 0 ? textPlace(page) : "above";
  return place === "above" ? (
    <TextAbove parts={parts} text={text} photos={photos} />
  ) : (
    <TextBeside parts={parts} text={text} photos={photos} side={place} />
  );
}

/** A text page's Markdown text as printed, in its columns, the text reflowing from one column to the next. */
export function PrintedText({ page }: { page: BookPage }) {
  return (
    <div
      style={{ columnCount: textColumns(page), columnGap: "4%" }}
      className={cn("min-h-0 flex-1 overflow-hidden", TEXT_CLASSES)}
    >
      <Markdown remarkPlugins={MARKDOWN_PLUGINS}>{page.text ?? ""}</Markdown>
    </div>
  );
}
