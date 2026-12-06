// The Raw vs Edited plugin's build step for the portfolio: `virtual:raw-vs-edited`, the unedited
// originals the portfolio may show, read from the committed photo data when the site is built, with
// only their size, crop and resized versions, never the JPEG's address or R2 key
// (plugins/raw-vs-edited/docs/README.md).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import {
  type OriginalEntry,
  publicOriginal,
} from "@servenup/raw-vs-edited-shared/src/utils/unedited-original.ts";

/** The module the Raw vs Edited page, its viewer button and the site menu import. */
const RAW_VS_EDITED = "virtual:raw-vs-edited";

/** The originals' combined list, from the repository root, and the local copy that wins when it's there. */
const ORIGINAL_FILES = [
  "apps/portfolio/src/data/raw-vs-edited/RAWVSEDITED.local.json",
  "apps/portfolio/src/data/raw-vs-edited/RAWVSEDITED.json",
];

/** The photos' combined list, and the local copy that wins when it has photos. */
const PHOTO_FILES = [
  "apps/portfolio/src/data/photos/ALLPHOTOS.local.json",
  "apps/portfolio/src/data/photos/ALLPHOTOS.json",
];

/** One photo's original file, as RAWVSEDITED.json lists it. */
type OriginalFile = OriginalEntry & { id: number };

/** The list in file, or none when it's missing, unreadable or not a list. */
function readList(file: string): unknown[] {
  try {
    const list: unknown = JSON.parse(readFileSync(file, "utf8"));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** The first of files with anything in it, read from root, or none. */
function firstList(root: string, files: string[]): unknown[] {
  for (const file of files) {
    const list = readList(path.join(root, file));
    if (list.length > 0) return list;
  }
  return [];
}

/** Whether value is an original's file, with its photo's ID and its versions. */
function isOriginalFile(value: unknown): value is OriginalFile {
  const file = value as Partial<OriginalFile> | null;
  return typeof file?.id === "number" && typeof file.images === "object" && file.images !== null;
}

/** Each photo's pixelated areas, by its ID, which a shown original's areas must have been saved against. */
function facesById(photos: unknown[]): Map<number, unknown> {
  const out = new Map<number, unknown>();
  for (const photo of photos as { id?: unknown; faces?: unknown }[]) {
    if (typeof photo?.id === "number") out.set(photo.id, photo.faces);
  }
  return out;
}

/**
 * The originals the portfolio may show, by photo ID: each marked to show and saved against its
 * photo's pixelated areas as they are now, with only its size, crop and resized versions.
 */
export function shownOriginals(root: string): Record<string, OriginalEntry> {
  const faces = facesById(firstList(root, PHOTO_FILES));
  const out: Record<string, OriginalEntry> = {};
  for (const file of firstList(root, ORIGINAL_FILES).filter(isOriginalFile)) {
    const { id, ...original } = file;
    const shown = faces.has(id) ? publicOriginal({ original, faces: faces.get(id) }) : undefined;
    if (shown) out[String(id)] = shown;
  }
  return out;
}

/**
 * Gives the portfolio `virtual:raw-vs-edited`: `shownOriginals`, the originals it may show by photo
 * ID, so the site menu can leave Raw vs Edited out while there are none. root is the repository's.
 */
export default function rawVsEditedPlugin(root: string): Plugin {
  return {
    name: "raw-vs-edited",
    resolveId: (id) => (id === RAW_VS_EDITED ? `\0${RAW_VS_EDITED}` : null),
    load(id) {
      if (id !== `\0${RAW_VS_EDITED}`) return null;
      // Only a file that's there: in dev, a missing watched file fails as an import.
      for (const file of [...ORIGINAL_FILES, ...PHOTO_FILES].map((f) => path.join(root, f))) {
        if (existsSync(file)) this.addWatchFile(file);
      }
      return `export const shownOriginals = ${JSON.stringify(shownOriginals(root))};\n`;
    },
  };
}
