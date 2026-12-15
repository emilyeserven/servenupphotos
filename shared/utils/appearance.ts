// The portfolio's look as the pipeline's Portfolio Appearance page keeps it (appearance/site.json), and the CSS it
// becomes. That page draws its preview from this, and the
// portfolio's build writes it over the theme (docs/portfolio-appearance.md). It imports
// nothing, so the build step can load it as it is.

/** The fonts a look can pick, by the ID the file keeps, each with its name and font stack. */
export const FONTS = {
  inter: {
    label: "Inter",
    stack:
      '"Inter Variable", ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
  },
  manrope: {
    label: "Manrope",
    stack:
      '"Manrope Variable", ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
  },
  system: {
    label: "System",
    stack: 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
  },
  serif: {
    label: "Serif",
    stack: 'ui-serif, "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
  },
  rounded: {
    label: "Rounded",
    stack:
      'ui-rounded, "Hiragino Maru Gothic ProN", Quicksand, Comfortaa, Manjari, "Arial Rounded MT Bold", Calibri, sans-serif',
  },
  mono: {
    label: "Monospace",
    stack: 'ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, monospace',
  },
} as const;

/** A font a look can pick. */
export type FontId = keyof typeof FONTS;

/** How round a look's corners can be, by the ID the file keeps, each with its name and size. */
export const RADII = {
  none: { label: "Square", rem: 0 },
  small: { label: "Slight", rem: 0.25 },
  medium: { label: "Rounded", rem: 0.625 },
  large: { label: "Very round", rem: 1 },
} as const;

/** How round a look's corners are. */
export type RadiusId = keyof typeof RADII;

/** The light or the dark side of a look. */
export type Mode = "light" | "dark";

/** The three colors picked for one side of a look, as hex colors such as "#1b1b1b". */
export interface ModeColors {
  /** The page's color. */
  background: string;
  /** The color of the page's text. */
  text: string;
  /** The color of the main buttons and of a control's chosen choice. */
  accent: string;
}

/** Where the homepage can put the showing photo's name, by the ID the file keeps, the usual place first. */
export const PHOTO_NAME_PLACES = {
  "bottom-left": "Bottom left",
  "bottom-center": "Bottom center",
  "bottom-right": "Bottom right",
  "top-left": "Top left",
  off: "Off",
} as const;

/** Where the homepage puts the showing photo's name, or "off" to leave it out. */
export type PhotoNamePlace = keyof typeof PHOTO_NAME_PLACES;

/** The sides the homepage's name and tiles can line up on, by the ID the file keeps. */
export const ALIGNS = { left: "Left", center: "Center", right: "Right" } as const;

/** Which side the homepage's name and tiles line up on. */
export type HomepageAlign = keyof typeof ALIGNS;

/** Where the homepage's feature tiles can go, by the ID the file keeps, the usual place first. */
export const TILES_PLACES = {
  "under-title": "Under the name",
  top: "Top",
  bottom: "Bottom",
} as const;

/** Where the homepage puts its feature tiles. */
export type TilesPlace = keyof typeof TILES_PLACES;

/** How the homepage is laid out; a part left out keeps its usual place. */
export interface HomepageLook {
  photoName?: PhotoNamePlace;
  align?: HomepageAlign;
  tiles?: TilesPlace;
}

/** The site's logo: a picture in R2 that the homepage shows in place of the site's name. */
export interface Logo {
  /** The picture's public link. */
  url: string;
  /** Its size in pixels. */
  width: number;
  height: number;
}

/**
 * The fonts from Google Fonts a look uses in place of its built-in font, by their family names as
 * Google lists them, such as "Playfair Display".
 */
export interface GoogleFonts {
  /** The family for all text; the look's built-in font when left out. */
  body?: string;
  /** The family for titles and headings; the same font as the text when left out. */
  heading?: string;
}

/** The most characters a site's name can have. */
export const MAX_SITE_NAME = 80;

/** The portfolio's look, as appearance/site.json keeps it. */
export interface Appearance {
  /** Always "site": there's one look. */
  id: "site";
  /** The built-in font of all text: the default font, Inter, or one picked from the others. */
  font: FontId;
  /** The built-in font of titles and headings; the same font as the text when left out. */
  headingFont?: FontId;
  radius: RadiusId;
  /** The colors while the visitor's Color theme is light. */
  light: ModeColors;
  /** The colors while it's dark. */
  dark: ModeColors;
  /**
   * The pages of the portfolio views shown as main features (big tiles in the site menu and on the
   * homepage), in order, such as "/map"; every other view is a lesser one. Left out, each view's
   * plugin decides, and an empty list makes none main.
   */
  mainViews?: string[];
  /** The site's name, on the homepage, in the link back to it and in the browser tab; the portfolio's own when left out. */
  siteName?: string;
  /** The logo the homepage shows in place of the site's name. */
  logo?: Logo;
  /** How the homepage is laid out; the usual layout when left out. */
  homepage?: HomepageLook;
  /** The fonts from Google Fonts used in place of `font`; none when left out. */
  googleFonts?: GoogleFonts;
}

/** The look the portfolio has with nothing saved: the same as its own theme file. */
export const DEFAULT_APPEARANCE: Appearance = {
  id: "site",
  font: "inter",
  radius: "medium",
  light: { background: "#ffffff", text: "#0a0a0a", accent: "#171717" },
  dark: { background: "#0a0a0a", text: "#fafafa", accent: "#e5e5e5" },
};

/** The looks Portfolio Appearance offers to start from, the portfolio's own first. */
export const PRESETS: { name: string; appearance: Appearance }[] = [
  { name: "Default", appearance: DEFAULT_APPEARANCE },
  {
    name: "Paper",
    appearance: {
      id: "site",
      font: "serif",
      radius: "small",
      light: { background: "#f6f1e7", text: "#2b2620", accent: "#8a4b2a" },
      dark: { background: "#1c1a17", text: "#ede6d8", accent: "#d9a066" },
    },
  },
  {
    name: "Slate",
    appearance: {
      id: "site",
      font: "system",
      radius: "medium",
      light: { background: "#f3f5f8", text: "#111827", accent: "#2563eb" },
      dark: { background: "#0f172a", text: "#e5e9f0", accent: "#60a5fa" },
    },
  },
  {
    name: "Forest",
    appearance: {
      id: "site",
      font: "rounded",
      radius: "large",
      light: { background: "#f2f5ef", text: "#1c2b22", accent: "#2f6b4f" },
      dark: { background: "#101914", text: "#e3ece4", accent: "#7fc8a0" },
    },
  },
  {
    name: "Ink",
    appearance: {
      id: "site",
      font: "mono",
      radius: "none",
      light: { background: "#ffffff", text: "#000000", accent: "#000000" },
      dark: { background: "#000000", text: "#ffffff", accent: "#ffffff" },
    },
  },
];

const HEX = /^#[0-9a-f]{6}$/;

function isColors(value: unknown): value is ModeColors {
  const colors = value as Partial<ModeColors> | null;
  return [colors?.background, colors?.text, colors?.accent].every(
    (color) => typeof color === "string" && HEX.test(color),
  );
}

/** Whether value is left out or a list of pages, as a look's main features are. */
function isPages(value: unknown): boolean {
  return (
    value === undefined ||
    (Array.isArray(value) &&
      value.every((page) => typeof page === "string" && page.startsWith("/")))
  );
}

/** An https link with nothing in it that could end an HTML attribute. */
const SAFE_LINK = /^https:\/\/[^\s"'<>]+$/;

/** Whether value is left out or a logo: a safe link and a size. */
function isLogo(value: unknown): boolean {
  if (value === undefined) return true;
  const logo = value as Partial<Logo> | null;
  return (
    typeof logo?.url === "string" &&
    SAFE_LINK.test(logo.url) &&
    Number.isFinite(logo.width) &&
    Number.isFinite(logo.height)
  );
}

/** Whether value is left out or one of choices' IDs. */
function isChoice(value: unknown, choices: object): boolean {
  return value === undefined || (typeof value === "string" && Object.hasOwn(choices, value));
}

/** Whether value is left out or a homepage layout whose parts are each one of their choices. */
function isHomepage(value: unknown): boolean {
  if (value === undefined) return true;
  const homepage = value as HomepageLook | null;
  return (
    homepage !== null &&
    typeof homepage === "object" &&
    isChoice(homepage.photoName, PHOTO_NAME_PLACES) &&
    isChoice(homepage.align, ALIGNS) &&
    isChoice(homepage.tiles, TILES_PLACES)
  );
}

/** A Google Fonts family name: letters, digits and single spaces, safe in a link and a CSS rule as it is. */
const FONT_FAMILY = /^[A-Za-z0-9]+( [A-Za-z0-9]+)*$/;

/** Whether text is a Google Fonts family name, such as "Playfair Display". */
export function isFontFamily(text: string): boolean {
  return text.length <= 60 && FONT_FAMILY.test(text);
}

/** Whether value is left out or a family name. */
function isFamily(value: unknown): boolean {
  return value === undefined || (typeof value === "string" && isFontFamily(value));
}

/** Whether value is left out or Google Fonts whose families are each left out or a family name. */
function isGoogleFonts(value: unknown): boolean {
  if (value === undefined) return true;
  const fonts = value as GoogleFonts | null;
  return (
    fonts !== null && typeof fonts === "object" && isFamily(fonts.body) && isFamily(fonts.heading)
  );
}

/** Whether value is left out or a site name short enough to keep. */
function isSiteName(value: unknown): boolean {
  return value === undefined || (typeof value === "string" && value.length <= MAX_SITE_NAME * 4);
}

/** Whether a look's parts beyond its colors, font and corners are each left out or well formed. */
function isSiteParts(look: Partial<Appearance>): boolean {
  return (
    isPages(look.mainViews) &&
    isSiteName(look.siteName) &&
    isLogo(look.logo) &&
    isHomepage(look.homepage) &&
    isGoogleFonts(look.googleFonts) &&
    (look.headingFont === undefined || Object.hasOwn(FONTS, look.headingFont))
  );
}

/**
 * Whether value is a look the portfolio can draw: a known font and corner size, hex colors and,
 * when it has them, main features given as pages, a site name, a logo with a safe link and a
 * homepage layout made of known choices.
 */
export function isAppearance(value: unknown): value is Appearance {
  const look = value as Partial<Appearance> | null;
  return (
    look?.id === "site" &&
    Object.hasOwn(FONTS, look.font ?? "") &&
    Object.hasOwn(RADII, look.radius ?? "") &&
    isColors(look.light) &&
    isColors(look.dark) &&
    isSiteParts(look)
  );
}

/** Whether two sides of a look have the same three colors. */
function sameColors(a: ModeColors, b: ModeColors): boolean {
  return a.background === b.background && a.text === b.text && a.accent === b.accent;
}

/** Whether two looks have the same fonts, corners and colors, whatever else they keep. */
export function sameAppearance(a: Appearance, b: Appearance): boolean {
  return (
    a.font === b.font &&
    a.headingFont === b.headingFont &&
    a.googleFonts?.body === b.googleFonts?.body &&
    a.googleFonts?.heading === b.googleFonts?.heading &&
    a.radius === b.radius &&
    sameColors(a.light, b.light) &&
    sameColors(a.dark, b.dark)
  );
}

/** One channel of a hex color, by where its two digits start, made linear as WCAG's luminance wants. */
function linearChannel(hex: string, at: number): number {
  const channel = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

/** How light a hex color is, from 0 (black) to 1 (white), as WCAG's relative luminance. */
function luminance(hex: string): number {
  return (
    0.2126 * linearChannel(hex, 1) + 0.7152 * linearChannel(hex, 3) + 0.0722 * linearChannel(hex, 5)
  );
}

/** WCAG's contrast ratio of two hex colors, from 1 (the same) to 21 (black on white). */
export function contrast(a: string, b: string): number {
  const [first, second] = [luminance(a), luminance(b)];
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** The contrast WCAG asks of body text against its background. */
export const READABLE_CONTRAST = 4.5;

/** White or near-black, whichever reads better on a hex color, for the text on the accent color. */
export function textOn(color: string): string {
  return contrast(color, "#ffffff") >= contrast(color, "#0a0a0a") ? "#ffffff" : "#0a0a0a";
}

/**
 * How much of the text color is mixed into the background for each in-between color, in percent,
 * picked so the default look's colors come out as the portfolio's own theme has them.
 */
const MIX: Record<
  Mode,
  Record<"card" | "muted" | "mutedText" | "border" | "input" | "ring", number>
> = {
  light: { card: 0, muted: 3.5, mutedText: 52, border: 9, input: 9, ring: 34 },
  dark: { card: 7, muted: 15, mutedText: 67, border: 10, input: 15, ring: 49 },
};

/**
 * Every theme variable one side of a look sets, by name: its three colors as they are, and the
 * rest (boxes, quiet fills, secondary text and lines) mixed from the background and the text.
 */
export function themeVars(colors: ModeColors, mode: Mode): Record<string, string> {
  const { background, text, accent } = colors;
  const mix = (percent: number) =>
    percent === 0 ? background : `color-mix(in oklab, ${text} ${percent}%, ${background})`;
  const amounts = MIX[mode];
  return {
    "--background": background,
    "--foreground": text,
    "--card": mix(amounts.card),
    "--card-foreground": text,
    "--popover": mix(amounts.card),
    "--popover-foreground": text,
    "--primary": accent,
    "--primary-foreground": textOn(accent),
    "--secondary": mix(amounts.muted),
    "--secondary-foreground": text,
    "--muted": mix(amounts.muted),
    "--muted-foreground": mix(amounts.mutedText),
    "--accent": mix(amounts.muted),
    "--accent-foreground": text,
    "--border": mix(amounts.border),
    "--input": mix(amounts.input),
    "--ring": mix(amounts.ring),
  };
}

/**
 * The font of all of a look's text, as a CSS font-family: its Google Font, when it has one, ahead
 * of its built-in font, which shows until the Google Font loads or if it can't.
 */
export function bodyFont(look: Appearance): string {
  const family = look.googleFonts?.body;
  return family ? `"${family}", ${FONTS[look.font].stack}` : FONTS[look.font].stack;
}

/**
 * The font of a look's titles and headings, as a CSS font-family: its Google Font for headings
 * ahead of its built-in one, or of the text's font without one; undefined when headings just use
 * the text's font.
 */
export function headingFont(look: Appearance): string | undefined {
  const builtIn = look.headingFont && FONTS[look.headingFont].stack;
  const family = look.googleFonts?.heading;
  return family ? `"${family}", ${builtIn ?? bodyFont(look)}` : builtIn;
}

/** The weights asked of Google Fonts for each family; it sends the ones the family has. */
const WEIGHTS = "400;500;600;700";

/** The link of the Google Fonts stylesheet for these families, each in the weights the site uses. */
export function googleFontsUrl(families: string[]): string {
  const query = families
    .map((family) => `family=${family.replaceAll(" ", "+")}:wght@${WEIGHTS}`)
    .join("&");
  return `https://fonts.googleapis.com/css2?${query}&display=swap`;
}

/** The Google Fonts families a look uses, the text's first, each once; none for a look without any. */
export function googleFamilies(look: Appearance): string[] {
  const { body, heading } = look.googleFonts ?? {};
  return [
    ...new Set([body, heading].filter((family) => family !== undefined && family !== "")),
  ] as string[];
}

/** The text font variable a look sets, left out when it's the default font with no Google Font. */
function bodyFontVar(look: Appearance): Record<string, string> {
  const usual = look.font === DEFAULT_APPEARANCE.font && !look.googleFonts?.body;
  return usual ? {} : { "--font-body": bodyFont(look) };
}

/** The heading font variable a look sets, left out when headings use the text's font. */
function headingFontVar(look: Appearance): Record<string, string> {
  const font = headingFont(look);
  return font ? { "--font-headings": font } : {};
}

/** The font and corner variables a look sets, leaving out the ones the default look has. */
function shapeVars(look: Appearance): Record<string, string> {
  return {
    ...bodyFontVar(look),
    ...headingFontVar(look),
    ...(look.radius === DEFAULT_APPEARANCE.radius
      ? {}
      : { "--radius": `${RADII[look.radius].rem}rem` }),
  };
}

/** A CSS rule setting vars on selector, or "" with none to set. */
function rule(selector: string, vars: Record<string, string>): string {
  const lines = Object.entries(vars).map(([name, value]) => `${name}:${value}`);
  return lines.length === 0 ? "" : `${selector}{${lines.join(";")}}`;
}

/**
 * The CSS that writes a look over the portfolio's theme file, or "" for the default look. Only
 * what differs from the default is written, so a look that changes the light colors alone leaves
 * the theme's dark colors as they are. Each selector outranks the theme file's `:root` and
 * `.dark`, wherever the rules land on the page.
 */
export function appearanceCss(look: Appearance): string {
  const side = (mode: Mode) =>
    sameColors(look[mode], DEFAULT_APPEARANCE[mode]) ? {} : themeVars(look[mode], mode);
  return [
    rule("html:root", shapeVars(look)),
    rule("html:root:not(.dark)", side("light")),
    rule("html:root.dark", side("dark")),
  ].join("");
}
