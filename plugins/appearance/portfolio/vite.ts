// The Appearance plugin's build step for the portfolio: writes the look saved in the pipeline's
// Settings → Appearance over the site's theme, as a <style> in the head of index.html
// (plugins/appearance/docs/README.md).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { HtmlTagDescriptor, Plugin } from "vite";
import {
  type Appearance,
  appearanceCss,
  googleFamilies,
  googleFontsUrl,
  isAppearance,
} from "@servenup/appearance-shared/src/utils/appearance.ts";

/** Where the committed look is, from the repository root, and the local copy that wins when it's there. */
const LOOK_FILES = [
  "apps/portfolio/src/data/appearance/APPEARANCE.local.json",
  "apps/portfolio/src/data/appearance/APPEARANCE.json",
];

/** The id of the look's <style> tag, so it's easy to find in the page. */
export const STYLE_ID = "appearance";

/** The JSON in file, or null when it's unreadable. */
function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/**
 * The look in the combined list (APPEARANCE.json) at the first of LOOK_FILES that's there, or null
 * when none is saved or the one saved isn't a look the portfolio can draw.
 */
export function readAppearance(root: string): Appearance | null {
  const file = LOOK_FILES.map((f) => path.join(root, f)).find((f) => existsSync(f));
  const list = file ? readJson(file) : null;
  const look: unknown = Array.isArray(list) ? list[0] : null;
  return isAppearance(look) ? look : null;
}

/**
 * The tags that load a look's Google Fonts: a head start on the two servers they come from, then
 * their stylesheet; none for a look without any ([Google Fonts CSS API](https://developers.google.com/fonts/docs/css2)).
 */
function googleFontTags(look: Appearance): HtmlTagDescriptor[] {
  const families = googleFamilies(look);
  if (families.length === 0) return [];
  const link = (attrs: Record<string, string | boolean>): HtmlTagDescriptor => ({
    tag: "link",
    attrs,
    injectTo: "head",
  });
  return [
    link({ rel: "preconnect", href: "https://fonts.googleapis.com" }),
    link({ rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: true }),
    link({ rel: "stylesheet", href: googleFontsUrl(families) }),
  ];
}

/** The look's <style> tag: none for the default look. */
function styleTags(look: Appearance): HtmlTagDescriptor[] {
  const css = appearanceCss(look);
  return css ? [{ tag: "style", attrs: { id: STYLE_ID }, children: css, injectTo: "head" }] : [];
}

/**
 * The look's tags for the head of index.html: the links that load its Google Fonts, then its
 * <style>; none with no look saved or the default one.
 */
export function appearanceTags(root: string): HtmlTagDescriptor[] {
  const look = readAppearance(root);
  return look ? [...googleFontTags(look), ...styleTags(look)] : [];
}

/** Text with the characters that mean something in HTML written as entities. */
function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/**
 * index.html with the look's site name as its `<title>`, which the browser tab shows; unchanged
 * with no look saved or no name picked.
 */
export function withSiteTitle(html: string, root: string): string {
  const name = readAppearance(root)?.siteName?.trim();
  return name ? html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(name)}</title>`) : html;
}

/**
 * Writes the saved look over the portfolio's theme on index.html, and its site name into the
 * page's title, and so on every page copied from it. root is the repository's. In dev it's read
 * again on each page load, so a look saved in the pipeline shows after a reload.
 */
export default function appearancePlugin(root: string): Plugin {
  return {
    name: "appearance",
    transformIndexHtml: (html) => ({ html: withSiteTitle(html, root), tags: appearanceTags(root) }),
  };
}
