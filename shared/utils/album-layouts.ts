/** One row of an album's layout: Markdown text above, its photos side by side, and text below. */
export interface AlbumRow {
  /** Markdown shown above the row's photos; "" for none. */
  textAbove: string;
  /** The IDs of the row's photos, left to right; empty for a row that's only text. */
  photos: number[];
  /** Markdown shown below the row's photos; "" for none. */
  textBelow: string;
}

/**
 * An album's cover photos and its rows, set on its pipeline page, as the Album Layouts plugin's
 * file for it keeps them (`album-layouts/<album ID>.json`, combined into ALBUMLAYOUTS.json).
 */
export interface AlbumLayout {
  /** The ID of the album it's for, which is also the file's name. */
  id: string;
  /** The IDs of up to 5 photos that stand for the album on the Albums page, in order; empty for its first 5 photos. */
  covers: number[];
  /** The album's rows of photos with Markdown text above and below each; empty for one photo after another. */
  layout: AlbumRow[];
}

/** Whether value reads as an album's layout file: an ID with lists of covers and rows. */
export function isAlbumLayout(value: unknown): value is AlbumLayout {
  const file = value as Partial<AlbumLayout> | null;
  return typeof file?.id === "string" && Array.isArray(file.covers) && Array.isArray(file.layout);
}
