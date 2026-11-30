import { useState } from "react";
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

/** The photo's image, sharp at the place's size: the resized version from R2 that covers it. */
function PlacedImage({ photo, alt }: { photo: Record<string, unknown>; alt: string }) {
  const [box, size] = useSize();
  const [failed, setFailed] = useState(false);
  const image = parseImage(photo as unknown as Parameters<typeof parseImage>[0]);
  if (!image || failed) return null;
  return (
    <div ref={box} className="size-full">
      <img
        src={image.src}
        {...slotSources(photo, size)}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="size-full object-cover"
      />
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
        className={cn("overflow-hidden rounded-sm", photo && "bg-neutral-800")}
      >
        {photo && <PlacedImage photo={photo} alt={alt} />}
      </div>
    </div>
  );
}
