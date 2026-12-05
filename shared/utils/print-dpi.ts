/** The resolution a printed photo needs to look sharp: 300 dots (pixels) per inch. */
export const PRINT_DPI = 300;

/** A size in pixels, such as a photo original's. */
export interface Pixels {
  width: number;
  height: number;
}

/** The original's pixel size from its photo JSON, or null when the JSON has none. */
export function photoPixels(data: unknown): Pixels | null {
  if (typeof data !== "object" || data === null) return null;
  const { width, height } = data as { width?: unknown; height?: unknown };
  return typeof width === "number" && typeof height === "number" ? { width, height } : null;
}
