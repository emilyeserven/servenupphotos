/** The unedited originals the portfolio may show, from the Raw vs Edited plugin's `vite.ts`. */
declare module "virtual:raw-vs-edited" {
  /**
   * Each shown original by its photo's ID: its size, the part of it the edit shows and its resized
   * versions, without its JPEG's address or R2 key.
   */
  export const shownOriginals: Record<
    string,
    import("@servenup/raw-vs-edited-shared/src/utils/unedited-original").OriginalEntry
  >;
}
