import { type CSSProperties, type ReactNode, useRef } from "react";
import type { PageParts } from "@portfolio/components/photo-book/page-parts";
import { usePhotoEdges } from "@portfolio/components/photo-book/photo-edges";
import {
  type LayoutLook,
  photoShape,
  textBeside,
  textFirst,
  titlePlace,
} from "@portfolio/lib/photo-book-layouts";
import { marginPadding } from "@portfolio/lib/photo-book-margins";
import { cn } from "@portfolio/lib/utils";

/** How each text alignment sits in its room, as flexbox's justify-content. */
const ALIGN: Record<LayoutLook["align"], CSSProperties["justifyContent"]> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
};

/**
 * The text and the photos side by side or one over the other, the text in its room on its side,
 * gap apart. With the layout lining the text up with the photos, its room is only as long as the
 * photos are drawn.
 */
function Split(props: {
  look: LayoutLook;
  text: ReactNode;
  photos: ReactNode;
  className?: string;
}) {
  const { look, text, photos, className } = props;
  const root = useRef<HTMLDivElement>(null);
  const beside = textBeside(look);
  const edges = usePhotoEdges(root, look.alignTo === "photo", beside);
  const room = (
    <TextRoom key="text" look={look} style={edges}>
      {text}
    </TextRoom>
  );
  return (
    <div
      ref={root}
      className={cn("flex min-h-0 min-w-0 flex-1", className)}
      style={{ flexDirection: beside ? "row" : "column", gap: `${look.gap}cqw` }}
    >
      {textFirst(look) ? [room, photos] : [photos, room]}
    </div>
  );
}

/** The text's room: its share of the page, the text in it where the layout aligns it. */
function TextRoom(props: { look: LayoutLook; style: CSSProperties; children: ReactNode }) {
  const { look, style, children } = props;
  return (
    <div
      className="flex min-h-0 min-w-0 shrink-0 flex-col gap-[2.5cqw] overflow-hidden [&>*]:shrink-0"
      style={{ flexBasis: `${look.textShare}%`, justifyContent: ALIGN[look.align], ...style }}
    >
      {children}
    </div>
  );
}

/** The photos' room: the photos one under another or side by side, gap apart. */
function PhotoRoom({ look, children }: { look: LayoutLook; children: ReactNode }) {
  return (
    <div
      key="photos"
      className="flex min-h-0 min-w-0 flex-1"
      style={{ flexDirection: look.arrange === "row" ? "row" : "column", gap: `${look.gap}cqw` }}
    >
      {children}
    </div>
  );
}

/** The layout's photo places by their place on the page: 0, 1, 2, … */
function photoIndexes(look: LayoutLook): number[] {
  return Array.from({ length: look.photos }, (_, i) => i);
}

/** The photo place i, in the layout's shape, taking its share of the room. */
function layoutSlot(parts: PageParts, look: LayoutLook, i: number): ReactNode {
  return parts.slot(i, photoShape(look), "flex-1");
}

/** The captions together in one column on the text's side, with the title when the layout puts it there. */
function ColumnBody(props: { parts: PageParts; look: LayoutLook; title: ReactNode }) {
  const { parts, look, title } = props;
  const captions = photoIndexes(look).map((i) => parts.caption(i));
  const photos = photoIndexes(look).map((i) => layoutSlot(parts, look, i));
  return (
    <Split
      look={look}
      text={
        <>
          {title}
          {captions}
        </>
      }
      photos={
        <PhotoRoom key="photos" look={look}>
          {photos}
        </PhotoRoom>
      }
    />
  );
}

/** Each caption beside its own photo, the first one under the title when the layout puts it there. */
function BesideBody(props: { parts: PageParts; look: LayoutLook; title: ReactNode }) {
  const { parts, look, title } = props;
  return (
    <PhotoRoom look={look}>
      {photoIndexes(look).map((i) => (
        <Split
          key={i}
          look={look}
          text={
            i === 0 && title ? (
              <>
                {title}
                {parts.caption(0)}
              </>
            ) : (
              parts.caption(i)
            )
          }
          photos={layoutSlot(parts, look, i)}
        />
      ))}
    </PhotoRoom>
  );
}

/**
 * A page in a layout made on the Layouts tab: its photos arranged and shaped as the layout says,
 * and its captions on the layout's side, together in one column or each beside its own photo,
 * inside the layout's margin, with its print offsets added when print is true. The title goes with the captions, across the top, or nowhere, as the
 * layout says.
 */
export function CustomBody(props: { parts: PageParts; look: LayoutLook; print: boolean }) {
  const { parts, look, print } = props;
  const place = titlePlace(look);
  const inText = place === "text" ? parts.title : null;
  const Body = look.captions === "column" ? ColumnBody : BesideBody;
  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-[2cqw]"
      style={{ padding: marginPadding(look, print) }}
    >
      {place === "top" && parts.title}
      <Body parts={parts} look={look} title={inText} />
    </div>
  );
}
