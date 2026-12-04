/** The bio, read from the committed photo data when the site is built, from the Bio plugin's `vite.ts`. */
declare module "virtual:bio" {
  /** A self-portrait uploaded for the bio alone, in R2. */
  export interface BioPortrait {
    /** The version the page shows, at most 1800px on its long edge. */
    image: string;
    /** The version at most 500px on its long edge. */
    small: string;
    width: number;
    height: number;
    alt: string;
  }
  /** One photo on the bio: one of the portfolio's photos, by its ID, or a self-portrait. */
  export type BioPhoto = { photo: number } | { portrait: BioPortrait };
  /** The bio: its text, in Markdown, and its photos in order. */
  export const bio: { text: string; photos: BioPhoto[] };
  /** Whether the bio has any text or photos to show. */
  export const hasBio: boolean;
}
