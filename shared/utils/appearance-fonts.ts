// The changes the Portfolio Appearance page's font pickers make to the look
// (docs/portfolio-appearance.md#fonts).
import {
  type Appearance,
  DEFAULT_APPEARANCE,
  FONTS,
  type FontId,
  type GoogleFonts,
  isFontFamily,
} from "#utils/appearance";

/** A typed font name with its spaces tidied to single ones, as Google lists families. */
export function tidyFamily(typed: string): string {
  return typed.trim().split(/\s+/).join(" ");
}

/** Why a typed font name can't be a Google Font, or undefined when it can (or is empty). */
export function familyProblem(typed: string): string | undefined {
  const name = tidyFamily(typed);
  if (name === "" || isFontFamily(name)) return undefined;
  return "Type the font's name as Google Fonts lists it, such as Playfair Display: letters, digits and spaces only.";
}

/**
 * The look with the Google Font for its text or its headings set to a typed name, or taken off
 * when the name is empty; the look keeps no Google Fonts at all once both are off.
 */
export function withGoogleFont(
  look: Appearance,
  part: keyof GoogleFonts,
  typed: string,
): Appearance {
  const fonts = { ...look.googleFonts, [part]: tidyFamily(typed) || undefined };
  const any = fonts.body !== undefined || fonts.heading !== undefined;
  return { ...look, googleFonts: any ? fonts : undefined };
}

/** What a font field shows: the name being typed, or else the family kept, or nothing. */
export function shownFamily(typed: string | null, kept: string | undefined): string {
  return typed ?? kept ?? "";
}

/**
 * The name to keep when a font field is left: the typed one, when it's a family name (or empty)
 * that differs from the one kept; undefined when nothing was typed, it can't be a family, or it's
 * the same.
 */
export function familyToKeep(typed: string | null, kept: string | undefined): string | undefined {
  if (typed === null || familyProblem(typed)) return undefined;
  return tidyFamily(typed) === (kept ?? "") ? undefined : typed;
}

/** The two parts of the portfolio's text a font is picked for: titles and headings, and everything else. */
export type FontPart = "heading" | "body";

/** Where a part's font comes from, by ID, with the name its picker shows. */
export const FONT_SOURCES = {
  default: "Default",
  builtin: "Built-In",
  google: "Google Font",
} as const;

/** One of FONT_SOURCES' IDs. */
export type FontSource = keyof typeof FONT_SOURCES;

/** The built-in fonts a picker lists under Built-In: every font but the default one. */
export const BUILT_IN_FONTS = (Object.keys(FONTS) as FontId[]).filter(
  (font) => font !== DEFAULT_APPEARANCE.font,
);

/** The first of the built-in fonts, which a part gets when Built-In is chosen. */
const FIRST_BUILT_IN: FontId = BUILT_IN_FONTS[0] ?? DEFAULT_APPEARANCE.font;

/** The built-in font a look keeps for a part: its headings' own, when it has one, or its text's. */
export function builtInFont(look: Appearance, part: FontPart): FontId {
  return part === "heading" ? (look.headingFont ?? look.font) : look.font;
}

/** Whether a part of a look has a built-in font other than its default: Inter for the text, the text's font for headings. */
function hasBuiltIn(look: Appearance, part: FontPart): boolean {
  return part === "heading"
    ? look.headingFont !== undefined
    : look.font !== DEFAULT_APPEARANCE.font;
}

/**
 * Where a part's font comes from: Google Fonts once the look names one for it, or while its field
 * was opened and is still empty; a built-in font once one is picked; and the default otherwise.
 */
export function fontSource(look: Appearance, part: FontPart, googleOpen: boolean): FontSource {
  if (googleOpen || look.googleFonts?.[part]) return "google";
  return hasBuiltIn(look, part) ? "builtin" : "default";
}

/** The look with a part's built-in font set, or handed back to its default when font is undefined. */
function withPartFont(look: Appearance, part: FontPart, font: FontId | undefined): Appearance {
  return part === "heading"
    ? { ...look, headingFont: font }
    : { ...look, font: font ?? DEFAULT_APPEARANCE.font };
}

/** The look with a built-in font picked for a part, which takes the part's Google Font off. */
export function withBuiltInFont(look: Appearance, part: FontPart, font: FontId): Appearance {
  return withPartFont(withGoogleFont(look, part, ""), part, font);
}

/**
 * The look after a part's picker is set to a source: Default takes the part's Google Font and
 * built-in font off, Built-In gives it the first built-in font unless it has one, and Google Font
 * changes nothing until a name is typed.
 */
export function withFontSource(look: Appearance, part: FontPart, source: FontSource): Appearance {
  if (source === "google") return look;
  const cleared = withGoogleFont(look, part, "");
  if (source === "default") return withPartFont(cleared, part, undefined);
  return hasBuiltIn(cleared, part) ? cleared : withPartFont(cleared, part, FIRST_BUILT_IN);
}
