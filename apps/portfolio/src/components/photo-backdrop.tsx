import { useEffect, useState } from "react";
import { BackdropCaption } from "#components/backdrop-caption";
import { focusIn, HOMEPAGE_ZONE, type ImagePhoto } from "#utils/spotlight-zones";
import { useArrowKeys } from "#utils/use-arrow-keys";
import { isNear, useTurn } from "#utils/use-turn";
import type { PhotoNamePlace } from "@servenup/shared/utils/appearance";
import { objectPosition } from "@servenup/shared/utils/spotlight-focus";
import { useSize } from "@servenup/shared/utils/use-size";
import { cn } from "@servenup/shared/utils/utils";

/** How long each photo shows behind the page, in milliseconds. */
const BACKDROP_MS = 7000;

/**
 * Photos filling the screen behind a page, fading in and out in turn with no tint over them, with the showing photo's title and a link to it on the map at the bottom, fading with it. Each
 * photo is cropped to put its homepage focus point where its placement says on the screen, the middle by default. The left and right arrow keys show
 * the photo before or after, and the next one waits its full time again. With reduced motion the
 * photo it starts on stays until an arrow key moves on. A photo fades in only once it has loaded.
 * It starts on the photo at `start`, the first by default, and calls `onShow` with each photo as
 * it comes up.
 */
export function PhotoBackdrop({
  photos,
  start,
  onShow,
  captionPlace = "bottom-left",
}: {
  photos: ImagePhoto[];
  /** The index of the photo to show first. */
  start?: number;
  /** Called with each photo as it starts showing. */
  onShow?: (photo: ImagePhoto) => void;
  /** Where the showing photo's title goes, or "off" to leave it out; the bottom left by default. */
  captionPlace?: PhotoNamePlace;
}) {
  const { turn, step } = useTurn(photos.length, BACKDROP_MS, start);
  useArrowKeys(step);
  const showing = photos.at(turn);
  useEffect(() => {
    if (showing) onShow?.(showing);
  }, [showing, onShow]);
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(new Set());
  const [ref, size] = useSize();
  return (
    <div ref={ref} className="fixed inset-0 z-0 overflow-hidden bg-black">
      {photos.map(
        (photo, index) =>
          isNear(index, turn, photos.length) && (
            <BackdropImage
              key={photo.id}
              photo={photo}
              showing={index === turn}
              screen={size}
              loaded={loaded.has(photo.id)}
              onLoad={() => setLoaded((ids) => new Set(ids).add(photo.id))}
            />
          ),
      )}
      {photos.map(
        (photo, index) =>
          captionPlace !== "off" &&
          isNear(index, turn, photos.length) && (
            <BackdropCaption
              place={captionPlace}
              key={photo.id}
              photo={photo}
              seen={index === turn && loaded.has(photo.id)}
            />
          ),
      )}
    </div>
  );
}

/**
 * One photo of the backdrop, seen only while it's showing and has loaded. The showing photo is the
 * page's largest image, so it's fetched first; the one loading ahead waits behind it.
 */
function BackdropImage({
  photo,
  showing,
  screen,
  loaded,
  onLoad,
}: {
  photo: ImagePhoto;
  showing: boolean;
  /** The backdrop's size, which the photo is cropped to fill. */
  screen: { width: number; height: number };
  loaded: boolean;
  onLoad: () => void;
}) {
  const { focus, placement } = focusIn(photo, HOMEPAGE_ZONE);
  return (
    <img
      src={photo.image.src}
      srcSet={photo.image.srcSet}
      sizes="100vw"
      alt=""
      aria-hidden
      fetchPriority={showing ? "high" : "low"}
      onLoad={onLoad}
      style={{
        objectPosition: objectPosition(focus, placement, photo.image, screen),
      }}
      className={cn(
        "absolute inset-0 size-full object-cover transition-opacity duration-2000 motion-reduce:transition-none",
        showing && loaded ? "opacity-100" : "opacity-0",
      )}
    />
  );
}
