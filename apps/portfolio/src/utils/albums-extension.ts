import type { ComponentType } from "react";
import type { ImagePhoto } from "#utils/spotlight-zones";

/** What a plugin's section on the Albums page is given. */
export interface AlbumsSectionProps {
  /** Opens a photo in the page's photo viewer, which steps through the albums' photos and then the section's. */
  onOpen: (photo: ImagePhoto) => void;
}

/**
 * What a plugin adds to the Albums page (`PortfolioPluginManifest.albums`): a section after the
 * albums' strips, such as Trips' strips of its Trip pages, and the photos it shows, which the
 * page's photo viewer steps through after the albums'.
 */
export interface AlbumsExtension {
  /** The photos the section shows, in order; the page counts it empty when there are none. */
  photos: readonly ImagePhoto[];
  /** Draws the section. */
  Section: ComponentType<AlbumsSectionProps>;
}
