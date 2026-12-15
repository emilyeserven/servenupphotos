import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import type { FieldChange, LocalEdit } from "@servenup/client-pipeline/src/stores/local-edits";
import { SPOTLIGHT } from "@servenup/client-pipeline/src/utils/photo-fields";
import type { SpotlightFocus, ZoneFocus } from "@servenup/shared/utils/photos";
import { isObject } from "@servenup/shared/utils/values";

/** A point of a photo, as percentages of its width and height from its top left corner. */
export type Focus = SpotlightFocus;

function isFocus(value: unknown): value is Focus {
  return isObject(value) && typeof value.x === "number" && typeof value.y === "number";
}

/** A saved focus point or placement as a focus, or null for the photo's middle when it isn't one. */
function asFocus(value: unknown): Focus | null {
  return isFocus(value) ? value : null;
}

/**
 * The photo's `spotlight`, which the plugin keeps in `site-spotlight/<photo id>.json`: its `zones`
 * and the older `focus` and `placement`; empty when it has none.
 */
function spotlightOf(data: Record<string, unknown>): Record<string, unknown> {
  const value = data[SPOTLIGHT];
  return isObject(value) ? value : {};
}

/** The photo's focus points by zone, as its data holds them; empty when it has none. */
function zoneFocusMap(data: Record<string, unknown>): Record<string, unknown> {
  const { zones } = spotlightOf(data);
  return isObject(zones) ? zones : {};
}

/** Whether the photo's data has its own focus point for the zone. */
export function hasOwnFocus(data: Record<string, unknown>, zone: string): boolean {
  return zone in zoneFocusMap(data);
}

/**
 * The photo's focus point and placement in the zone: its own for the zone, or else the single
 * `focus` and `placement` it had before each zone had its own.
 */
export function zoneFocusOf(data: Record<string, unknown>, zone: string): ZoneFocus {
  const entry = zoneFocusMap(data)[zone];
  if (isObject(entry)) return { focus: asFocus(entry.focus), placement: asFocus(entry.placement) };
  const { focus, placement } = spotlightOf(data);
  return { focus: asFocus(focus), placement: asFocus(placement) };
}

/** The photo's data with its local edit applied, as Commit will save it. */
export function editedData(
  edits: Record<string, LocalEdit>,
  photo: SocialPhoto,
): Record<string, unknown> {
  const edit = edits[photo.path];
  return edit ? { ...photo.data, ...edit.fields } : photo.data;
}

/**
 * The local edit of the photo's `spotlight` that gives the photo, whose data with its local edit is
 * `data`, the focus point and placement `next` in the zone, keeping its other zones' and its older
 * single focus point.
 */
export function zoneFocusChange(
  photo: SocialPhoto,
  data: Record<string, unknown>,
  zone: string,
  next: ZoneFocus,
): FieldChange {
  const { focus = null, placement = null } = spotlightOf(data);
  const zones = { ...zoneFocusMap(data), [zone]: next };
  return { path: photo.path, before: photo.data, value: { focus, placement, zones } };
}

/** A percentage from 0 to 100, rounded to a whole one. */
function percent(offset: number, size: number): number {
  return Math.min(100, Math.max(0, Math.round((offset / size) * 100)));
}

/** The point clicked in an element, as a focus. */
export function clickedFocus(clientX: number, clientY: number, box: DOMRect): Focus {
  return { x: percent(clientX - box.left, box.width), y: percent(clientY - box.top, box.height) };
}

/** The Medium version in a photo's data, or a smaller one; undefined when it has none. */
function resizedPhoto(data: Record<string, unknown>): string | undefined {
  const images = isObject(data.images) ? data.images : {};
  const found = [images.medium, images.small, images.xsmall].find((url) => typeof url === "string");
  return found as string | undefined;
}

/** The photo's Medium version, or a smaller one, or else its Square Thumbnail. */
export function wholePhoto(photo: SocialPhoto): string | null {
  return resizedPhoto(photo.data) ?? photo.image;
}
