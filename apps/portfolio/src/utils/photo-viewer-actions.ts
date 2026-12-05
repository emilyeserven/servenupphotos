import type { PhotoViewerPop } from "#utils/photo-viewer-extension";
import { portfolioPlugins } from "#utils/plugins.gen";
import type { Photo, PhotoImage } from "@servenup/shared/utils/photos";

/** A photo with resized versions in R2, which is all the photo viewer can show. */
type ImagePhoto = Photo & { image: PhotoImage };

/** Pops an icon over the photo in the photo viewer. */
type Pop = (pop: PhotoViewerPop) => void;

/**
 * The keys the switched-on plugins give the photo viewer, by key name, each running the plugin's
 * step for the photo and popping what it returns. Empty with no photo or no plugin giving any.
 */
export function pluginViewerKeys(photo: ImagePhoto | null, pop: Pop): Record<string, () => void> {
  if (!photo) return {};
  const steps = portfolioPlugins.flatMap((p) => Object.entries(p.photoViewer?.keys ?? {}));
  return Object.fromEntries(steps.map(([key, step]) => [key, () => pop(step(photo))]));
}

/**
 * What a double tap on the photo does: every switched-on plugin's double tap step, each popping what
 * it returns. Nothing happens when no plugin gives one.
 */
export function pluginDoubleTap(photo: ImagePhoto, pop: Pop): () => void {
  const steps = portfolioPlugins.flatMap((p) => p.photoViewer?.onDoubleTap ?? []);
  return () => steps.forEach((step) => pop(step(photo)));
}
