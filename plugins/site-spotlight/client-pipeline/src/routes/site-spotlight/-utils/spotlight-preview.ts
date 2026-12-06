import type { PreviewPhoto } from "#routes/site-spotlight/-components/SpotlightPreview";
import type { Focus } from "#routes/site-spotlight/-utils/spotlight-focus-edits";
import {
  CUSTOM_GPS_POSITION,
  FILE,
  GPS_POSITION,
  TITLE,
} from "@servenup/client-pipeline/src/utils/photo-fields";

/** A string field of a photo's data, trimmed, or undefined when it's empty or not a string. */
function text(data: Record<string, unknown>, field: string): string | undefined {
  const value = data[field];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/** The photo's title as the portfolio shows it: the one written, or else its file name without the extension. */
function titleOf(data: Record<string, unknown>): string {
  return text(data, TITLE) ?? (text(data, FILE) ?? "").replace(/\.[^.]*$/, "");
}

/**
 * Whether the portfolio's map can likely place the photo: it has a GPS position, written on the
 * Photo page or from its EXIF, or a place, which the map uses when that place has a position.
 */
function hasPosition(data: Record<string, unknown>): boolean {
  const gps = text(data, CUSTOM_GPS_POSITION) ?? text(data, GPS_POSITION);
  return gps !== undefined || (Array.isArray(data.places) && data.places.length > 0);
}

/** A photo's data as a spotlight preview shows it, with src as its image and the focus and placement given. */
export function previewOf(
  data: Record<string, unknown>,
  src: string,
  focus: Focus | null,
  placement: Focus | null,
): PreviewPhoto {
  return { src, title: titleOf(data), focus, placement, onMap: hasPosition(data) };
}
