import { BlurPlaceholder, FadeInImage } from "@/components/blur-up-image";
import { type SlotShape, shapeStyle } from "@portfolio/components/photo-book/page-parts";
import { PHOTO_BOX_ATTRIBUTE } from "@portfolio/components/photo-book/photo-edges";
import { slotSources } from "@portfolio/lib/photo-book-image";
import { parseImage } from "@portfolio/lib/photo-image";
import { useSize } from "@portfolio/lib/use-size";
import { cn } from "@portfolio/lib/utils";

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
 * A photo's place on a printed page, keeping its shape as large as the room it's given allows, the
 * photo cropped to fill it; an empty place is left blank, as the book prints it.
 */
export function BookPhoto({ photo, alt, shape, className }: BookPhotoProps) {
  return (
    <div
      className={cn("flex min-h-0 min-w-0 items-center justify-center", className)}
      style={{ containerType: "size" }}
    >
      <div
        {...{ [PHOTO_BOX_ATTRIBUTE]: "" }}
        style={shapeStyle(shape)}
        className={cn("overflow-hidden", photo && "bg-neutral-800")}
      >
        {photo && <PlacedImage photo={photo} alt={alt} />}
      </div>
    </div>
  );
}
