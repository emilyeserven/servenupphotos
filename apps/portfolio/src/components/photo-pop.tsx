import type { PhotoViewerPop } from "#utils/photo-viewer-extension";
import { cn } from "@servenup/shared/utils/utils";

/**
 * A big icon that pops up over the photo in the photo viewer and fades away, after a plugin's double
 * tap or key, such as the heart when the Likes plugin likes the photo.
 */
export function PhotoPop({ pop, onDone }: { pop: PhotoViewerPop; onDone: () => void }) {
  const Icon = pop.icon;
  return (
    <span
      aria-hidden
      onAnimationEnd={onDone}
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
    >
      <Icon
        className={cn(
          "size-24 animate-photo-pop text-white/90 drop-shadow-lg",
          pop.filled && "fill-white/90",
        )}
      />
    </span>
  );
}
