import type { LucideIcon } from "lucide-react";
import type { Photo, PhotoImage } from "@servenup/shared/utils/photos";

/** A photo with resized versions in R2, which is all the photo viewer can show. */
type ImagePhoto = Photo & { image: PhotoImage };

/**
 * The big icon that pops up over the photo in the photo viewer and fades away after a plugin's
 * double tap or key has done something, such as the Likes plugin's heart.
 */
export interface PhotoViewerPop {
  icon: LucideIcon;
  /** Set to fill the icon in, as the heart for a like is; left out for an outline. */
  filled?: boolean;
}

/**
 * What a plugin does in the photo viewer beyond its buttons (`PortfolioPluginManifest.photoViewer`):
 * what a double tap on the photo does and what its keys do, each popping an icon over the photo. With
 * no plugin giving one, a double tap and those keys do nothing.
 */
export interface PhotoViewerExtension {
  /** Runs when the photo is double tapped (or double clicked), and says what pops over it. */
  onDoubleTap?: (photo: ImagePhoto) => PhotoViewerPop;
  /**
   * Runs when one of these keys is pressed, by key name (`z`, `Z`), and says what pops over the
   * photo. Ignored while Ctrl, Alt or Cmd is held or while typing in a field.
   */
  keys?: Readonly<Record<string, (photo: ImagePhoto) => PhotoViewerPop>>;
}
