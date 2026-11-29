/**
 * Which of the photo book's own fonts the backend's Chrome needs with the pages, so they can be
 * sent inside the page. The backend can't load them from the pipeline's address, and without them
 * its Chrome falls back to the Docker image's Noto Sans CJK, which it can only put in a PDF as
 * Type 3 fonts, which Blurb refuses as "Non-embedded font found".
 */

/** The fonts the book's pages are drawn in that the pipeline bundles, by their CSS family name. */
const BOOK_FONT_FAMILIES = ["Book Arabic", "Noto Sans JP", "Noto Sans KR"];

/** One `@font-face` of a style sheet: its family, its `unicode-range` and its font file's address. */
export interface FontFaceSource {
  /** The family's name, without quotes. */
  family: string;
  /** The `unicode-range` as written, such as "U+0600-06FF, U+25ee8"; "" for every letter. */
  unicodeRange: string;
  /** The whole address of its first font file. */
  url: string;
}

/** The letter ranges a `unicode-range` covers, each first and last code point; every letter for "". */
export function parseUnicodeRange(range: string): [number, number][] {
  if (range.trim() === "") return [[0, 0x10ffff]];
  return range
    .split(",")
    .map((part) => part.trim().replace(/^u\+/i, ""))
    .filter((part) => part !== "")
    .map((part): [number, number] => {
      if (part.includes("?")) {
        return [parseInt(part.replaceAll("?", "0"), 16), parseInt(part.replaceAll("?", "f"), 16)];
      }
      const [first = "", last = first] = part.split("-");
      return [parseInt(first, 16), parseInt(last, 16)];
    });
}

/**
 * Whether Helvetica (Liberation Sans in the backend) draws the letter at codePoint itself: Latin
 * letters with their accents, and the dashes, quotes and spaces of general punctuation. Those never
 * reach the book's other fonts, so their parts of Noto Sans JP and KR aren't sent.
 */
function helveticaDraws(codePoint: number): boolean {
  return codePoint < 0x370 || (codePoint >= 0x2000 && codePoint <= 0x206f);
}

/**
 * The addresses of the book fonts that text uses: each `@font-face` of a family in
 * BOOK_FONT_FAMILIES whose `unicode-range` holds one of text's letters that Helvetica doesn't
 * draw, once each.
 */
export function fontsUsedBy(faces: FontFaceSource[], text: string): string[] {
  const codePoints = [...text].map((letter) => letter.codePointAt(0) ?? 0);
  const letters = [...new Set(codePoints.filter((codePoint) => !helveticaDraws(codePoint)))];
  const used = faces.filter(
    (face) =>
      BOOK_FONT_FAMILIES.includes(face.family) &&
      parseUnicodeRange(face.unicodeRange).some(([first, last]) =>
        letters.some((letter) => letter >= first && letter <= last),
      ),
  );
  return [...new Set(used.map((face) => face.url))];
}

/** The first `url(…)` in an `@font-face`'s `src`, such as `url("/assets/a.woff2") format("woff2")`. */
export function firstFontUrl(src: string): string | null {
  return /url\(\s*(['"]?)(.*?)\1\s*\)/.exec(src)?.[2] ?? null;
}

/** An `@font-face` rule's text with its `src` replaced by the one font file at dataUrl. */
export function withFontSrc(ruleText: string, dataUrl: string): string {
  return ruleText.replace(/src\s*:[^;}]*/, `src: url("${dataUrl}")`);
}
