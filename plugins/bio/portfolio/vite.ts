// The Bio plugin's build step for the portfolio: `virtual:bio`, the bio as the portfolio shows it,
// read from the committed photo data when the site is built (plugins/bio/docs/README.md).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

/** The module the Bio page and the site menu import. */
const BIO = "virtual:bio";

/** Where the committed bio is, from the repository root, and the local copy that wins when it's there. */
const BIO_FILES = [
  "apps/portfolio/src/data/bio/ALLBIO.local.json",
  "apps/portfolio/src/data/bio/ALLBIO.json",
];

/** A self-portrait as the bio file keeps it. */
interface Portrait {
  image: string;
  small: string;
  width: number;
  height: number;
  alt: string;
}

/** One photo on the bio as the portfolio shows it: a portfolio photo by its ID, or a self-portrait. */
type ShownBioPhoto = { photo: number } | { portrait: Portrait };

/** The JSON in file, or null when it's missing or unreadable. */
function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** The photo file at a path in the repository's ID, or null when it can't be read or has none. */
function photoId(root: string, file: string): number | null {
  const id = (readJson(path.join(root, file)) as { id?: unknown } | null)?.id;
  return typeof id === "number" ? id : null;
}

/** One of the bio file's photos as the portfolio shows it: none when its photo file is gone. */
function shownPhoto(
  root: string,
  entry: { photo?: unknown; portrait?: Portrait },
): ShownBioPhoto[] {
  if (entry.portrait) return [{ portrait: entry.portrait }];
  const id = typeof entry.photo === "string" ? photoId(root, entry.photo) : null;
  return id === null ? [] : [{ photo: id }];
}

/** The bio file as the combined list at the first of BIO_FILES that's there keeps it, or an empty one. */
function bioFile(root: string): {
  text: string;
  photos: { photo?: unknown; portrait?: Portrait }[];
} {
  const file = BIO_FILES.map((f) => path.join(root, f)).find((f) => existsSync(f));
  const list = file ? readJson(file) : null;
  const bio = Array.isArray(list) ? list[0] : null;
  return { text: String(bio?.text ?? ""), photos: Array.isArray(bio?.photos) ? bio.photos : [] };
}

/**
 * The bio in the combined list (ALLBIO.json), with each portfolio photo turned into its ID, which
 * the portfolio's photo list goes by; its text is "" and its photos none when there's no bio.
 */
export function readBio(root: string): { text: string; photos: ShownBioPhoto[] } {
  const { text, photos } = bioFile(root);
  return { text, photos: photos.flatMap((entry) => shownPhoto(root, entry ?? {})) };
}

/**
 * Gives the portfolio `virtual:bio`: `bio`, its text and photos, and `hasBio`, whether there's
 * anything to show, so the site menu leaves Bio out while it's empty. root is the repository's,
 * which the bio's photo paths start from.
 */
export default function bioPlugin(root: string): Plugin {
  return {
    name: "bio",
    resolveId: (id) => (id === BIO ? `\0${BIO}` : null),
    load(id) {
      if (id !== `\0${BIO}`) return null;
      // Only a file that's there: in dev, a missing watched file fails as an import.
      for (const file of BIO_FILES.map((f) => path.join(root, f)).filter((f) => existsSync(f))) {
        this.addWatchFile(file);
      }
      const bio = readBio(root);
      const hasBio = bio.text.trim() !== "" || bio.photos.length > 0;
      return `export const bio = ${JSON.stringify(bio)};\nexport const hasBio = ${hasBio};\n`;
    },
  };
}
