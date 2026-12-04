import { type ImgHTMLAttributes, useState } from "react";
import { cn } from "@servenup/shared/utils/utils";

/** The index of the first of a list of images that hasn't failed to load, moved on by `next`. */
function useFallback() {
  const [index, setIndex] = useState(0);
  return { index, next: () => setIndex((i) => i + 1) };
}

/** Whether img has already loaded, as a cached image can before React listens for it. */
function isLoaded(img: HTMLImageElement | null): boolean {
  return Boolean(img?.complete && img.naturalWidth > 0);
}

/**
 * A tiny image blurred over its box, under the photo while it loads (see FadeInImage), trying the
 * next of sources when one won't load; nothing when none is left.
 */
export function BlurPlaceholder({ sources }: { sources: string[] }) {
  const fallback = useFallback();
  const src = sources[fallback.index];
  if (!src) return null;
  return (
    <img
      key={src}
      src={src}
      alt=""
      aria-hidden
      loading="lazy"
      onError={fallback.next}
      className="absolute inset-0 size-full scale-110 object-cover blur-md"
    />
  );
}

/**
 * The photo, fading in over its BlurPlaceholder once it loads, trying the next of sources when one
 * won't load. When none of them load, nothing covers the placeholder, so the box stays blurred
 * rather than showing a broken image.
 */
export function FadeInImage(props: {
  sources: ImgHTMLAttributes<HTMLImageElement>[];
  alt: string;
}) {
  const { sources, alt } = props;
  const fallback = useFallback();
  const [loaded, setLoaded] = useState(false);
  const source = sources[fallback.index];
  if (!source) return null;
  return (
    <img
      key={source.src}
      {...source}
      ref={(img) => {
        if (isLoaded(img)) setLoaded(true);
      }}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => {
        setLoaded(false);
        fallback.next();
      }}
      className={cn(
        "relative size-full object-cover transition-opacity duration-500",
        loaded ? "opacity-100" : "opacity-0",
      )}
    />
  );
}
