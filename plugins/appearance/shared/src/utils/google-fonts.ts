// The changes Settings → Appearance's Google Font fields make to the look
// (plugins/appearance/docs/README.md#google-fonts).
import { type Appearance, type FontId, type GoogleFonts, isFontFamily } from "#utils/appearance";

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

/** The Fonts picker's choice that stands for a font from Google Fonts, beside the built-in ones. */
export const GOOGLE_CHOICE = "google";

/** What the Fonts picker can show as chosen: a built-in font or a font from Google Fonts. */
export type FontChoice = FontId | typeof GOOGLE_CHOICE;

/**
 * The Fonts picker's choice for a look: Google Fonts once the look names one, or while its fields
 * were opened and are still empty, and the look's built-in font otherwise.
 */
export function fontChoice(look: Appearance, googleOpen: boolean): FontChoice {
  return googleOpen || look.googleFonts ? GOOGLE_CHOICE : look.font;
}

/**
 * The look after a choice in the Fonts picker: a built-in font replaces the look's font and takes
 * its Google Fonts off, and choosing Google Fonts changes nothing until a name is typed.
 */
export function withFontChoice(look: Appearance, choice: FontChoice): Appearance {
  if (choice === GOOGLE_CHOICE) return look;
  return { ...look, font: choice, googleFonts: undefined };
}
