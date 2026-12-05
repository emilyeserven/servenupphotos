import { type CSSProperties, createContext, type ReactNode, useContext } from "react";
import { type SlotShape, shapeStyle } from "@servenup/books-shared/src/utils/page-parts";
import { slotSources } from "@servenup/books-shared/src/utils/photo-book-image";
import { PHOTO_BOX_ATTRIBUTE } from "@servenup/books-shared/src/utils/photo-edges";
import { BlurPlaceholder, FadeInImage } from "@servenup/portfolio/src/components/blur-up-image";
import { parseImage } from "@servenup/shared/utils/photo-image";
import { useSize } from "@servenup/shared/utils/use-size";
import { cn } from "@servenup/shared/utils/utils";

interface BookPhotoProps {
  /** The photo's file; undefined for an empty place, or a photo the portfolio doesn't have. */
  photo: Record<string, unknown> | undefined;
  /** What the photo is called, for screen readers. */
  alt: string;
  shape: SlotShape;
  className?: string;
}

/**
 * The photo's image, sharp at the place's size: the resized version from R2 that covers it, fading
 * in over the photo's blurred preview once it loads, as the Grid's tiles do.
 */
function PlacedImage({ photo, alt }: { photo: Record<string, unknown>; alt: string }) {
  const [box, size] = useSize();
  const image = parseImage(photo as unknown as Parameters<typeof parseImage>[0]);
  return (
    <div ref={box} className="relative size-full overflow-hidden">
      {image && (
        <>
          <BlurPlaceholder
            sources={[image.preview, image.small].filter((url): url is string => Boolean(url))}
          />
          {size.width > 0 && (
            <FadeInImage sources={[{ src: image.src, ...slotSources(photo, size) }]} alt={alt} />
          )}
        </>
      )}
    </div>
  );
}

/**
 * How a photo on the Book viewer's pages opens in the photo viewer: given a photo's ID, what
 * clicking it does, or undefined for a photo the photo viewer can't show. Left out (the default),
 * the pages' photos don't open, as in print.
 */
export const BookPhotoOpener = createContext<(id: number) => (() => void) | undefined>(
  () => undefined,
);

/** What clicking a place's photo does, from its file's ID; undefined when it doesn't open. */
function useOpenPhoto(photo: Record<string, unknown> | undefined): (() => void) | undefined {
  const opener = useContext(BookPhotoOpener);
  return typeof photo?.id === "number" ? opener(photo.id) : undefined;
}

/**
 * The photo's box, a button that opens the photo larger in the photo viewer when onOpen is given,
 * or a plain box when it isn't.
 */
function PhotoBox(props: {
  onOpen: (() => void) | undefined;
  alt: string;
  className: string | undefined;
  style: CSSProperties;
  children: ReactNode;
}) {
  const { onOpen, alt, className, style, children } = props;
  const box = { [PHOTO_BOX_ATTRIBUTE]: "", style };
  if (!onOpen) {
    return (
      <div {...box} className={className}>
        {children}
      </div>
    );
  }
  return (
    <button
      type="button"
      {...box}
      aria-label={alt ? `Enlarge ${alt}` : "Enlarge photo"}
      title={alt || undefined}
      onClick={onOpen}
      className={cn(
        "block cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * A photo's place on a printed page, keeping its shape as large as the room it's given allows, the
 * photo cropped to fill it; an empty place is left blank, as the book prints it. In the Book
 * viewer, clicking the photo opens it larger in the photo viewer (BookPhotoOpener).
 */
export function BookPhoto({ photo, alt, shape, className }: BookPhotoProps) {
  const onOpen = useOpenPhoto(photo);
  return (
    <div
      className={cn("flex min-h-0 min-w-0 items-center justify-center", className)}
      style={{ containerType: "size" }}
    >
      <PhotoBox
        onOpen={onOpen}
        alt={alt}
        style={shapeStyle(shape)}
        className={cn("overflow-hidden", photo && "bg-neutral-800")}
      >
        {photo && <PlacedImage photo={photo} alt={alt} />}
      </PhotoBox>
    </div>
  );
}
