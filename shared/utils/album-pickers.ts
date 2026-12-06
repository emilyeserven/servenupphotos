import { useSyncExternalStore } from "react";
import type { Photo } from "#utils/photos";

/**
 * Albums whose photos a plugin picks rather than the photo files listing them, such as Smart
 * Albums, whose saved rules pick every photo they match.
 *
 * > Frontend analogy: a derived selector a plugin hands the host, which the host runs over the
 * > photos when it reads them, like a `useMemo` that appends computed album IDs.
 */
export interface AlbumPicker {
  /** The IDs of the albums it picks the photos of. */
  ids: ReadonlySet<string>;
  /**
   * The photos, each in the albums of `ids` the plugin picks it for (after its own albums) and in
   * none of `ids` its file lists itself, since only the plugin puts a photo in them. A photo in no
   * new album and listing none of them is given back as it was.
   */
  pick: <T extends Photo>(photos: T[]) => T[];
}

/** The albums the switched-on plugins pick the photos of, as `setAlbumPickers` last set them. */
let pickers: readonly AlbumPicker[] = [];

/** What `useAlbumPickers` and `onAlbumPickers` call back when the pickers change. */
const listeners = new Set<() => void>();

/**
 * Sets the albums the switched-on plugins pick the photos of (their manifests' `albumPicker`):
 * the portfolio does it once at load, the pipeline each time the photo data or the plugins change.
 */
export function setAlbumPickers(list: readonly AlbumPicker[]): void {
  if (list === pickers) return;
  pickers = list;
  for (const listener of listeners) listener();
}

/** Calls listener each time the pickers change, until the returned function is called. */
export function onAlbumPickers(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The albums the switched-on plugins pick the photos of; none while no such plugin is on. */
export function albumPickers(): readonly AlbumPicker[] {
  return pickers;
}

/** The pickers, re-rendering the component when `setAlbumPickers` changes them. */
export function useAlbumPickers(): readonly AlbumPicker[] {
  return useSyncExternalStore(onAlbumPickers, albumPickers, albumPickers);
}

/**
 * Whether a plugin picks the photos of the album with the ID, such as a Smart Album: it then has
 * no photos added by hand, and no covers or layout of its own.
 */
export function isPickedAlbum(id: string, list: readonly AlbumPicker[] = pickers): boolean {
  return list.some((picker) => picker.ids.has(id));
}

/** The photos, each in the albums every picker in list picks it for. */
export function withPickedAlbums<T extends Photo>(
  photos: T[],
  list: readonly AlbumPicker[] = pickers,
): T[] {
  return list.reduce((current, picker) => picker.pick(current), photos);
}
