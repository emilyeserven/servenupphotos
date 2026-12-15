import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Appearance,
  DEFAULT_APPEARANCE,
  PRESETS,
  READABLE_CONTRAST,
  appearanceCss,
  bodyFont,
  contrast,
  googleFamilies,
  googleFontsUrl,
  headingFont,
  isFontFamily,
  isAppearance,
  sameAppearance,
  textOn,
  themeVars,
} from "#utils/appearance";

const paper = PRESETS.find((preset) => preset.name === "Paper")?.appearance ?? DEFAULT_APPEARANCE;

test("the default look writes nothing over the theme file", () => {
  assert.equal(appearanceCss(DEFAULT_APPEARANCE), "");
});

test("a look that changes only the light colors leaves the dark ones to the theme file", () => {
  const look: Appearance = { ...DEFAULT_APPEARANCE, light: paper.light };
  const css = appearanceCss(look);
  assert.match(css, /^html:root:not\(\.dark\)\{--background:#f6f1e7;--foreground:#2b2620;/);
  assert.doesNotMatch(css, /html:root\.dark/);
  assert.doesNotMatch(css, /--font-body|--radius/);
});

test("a look's font and corners are set for both sides, before the colors", () => {
  const css = appearanceCss(paper);
  assert.match(css, /^html:root\{--font-body:ui-serif,[^}]*;--radius:0\.25rem\}/);
  assert.match(css, /html:root\.dark\{--background:#1c1a17;/);
});

test("a Google Font goes ahead of the built-in font, and a heading font ahead of the text's", () => {
  const look: Appearance = {
    ...DEFAULT_APPEARANCE,
    googleFonts: { body: "Playfair Display", heading: "Lobster" },
  };
  assert.match(bodyFont(look), /^"Playfair Display", "Inter Variable",/);
  assert.match(headingFont(look) ?? "", /^"Lobster", "Playfair Display", "Inter Variable",/);
  assert.equal(headingFont(DEFAULT_APPEARANCE), undefined);
  const serifHeadings: Appearance = { ...DEFAULT_APPEARANCE, headingFont: "serif" };
  assert.match(headingFont(serifHeadings) ?? "", /^ui-serif,/);
  assert.match(appearanceCss(serifHeadings), /^html:root\{--font-headings:ui-serif,/);
  assert.match(
    headingFont({ ...serifHeadings, googleFonts: { heading: "Lobster" } }) ?? "",
    /^"Lobster", ui-serif,/,
  );
  const css = appearanceCss(look);
  assert.match(css, /^html:root\{--font-body:"Playfair Display",[^;]*;--font-headings:"Lobster",/);
  assert.deepEqual(googleFamilies(look), ["Playfair Display", "Lobster"]);
  assert.deepEqual(
    googleFamilies({ ...look, googleFonts: { body: "Lobster", heading: "Lobster" } }),
    ["Lobster"],
  );
  assert.deepEqual(googleFamilies(DEFAULT_APPEARANCE), []);
});

test("the Google Fonts link asks for each family with its spaces as plus signs", () => {
  assert.equal(
    googleFontsUrl(["Playfair Display", "Lobster"]),
    "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Lobster:wght@400;500;600;700&display=swap",
  );
});

test("a font name with anything but letters, digits and single spaces isn't a family", () => {
  assert.ok(isFontFamily("M PLUS 1p"));
  assert.equal(isFontFamily("Lobster;}body{display:none"), false);
  assert.equal(isFontFamily("Lobster&family=Evil"), false);
  assert.equal(isFontFamily("Two  Spaces"), false);
  assert.equal(isAppearance({ ...paper, googleFonts: { body: "Lobster" } }), true);
  assert.equal(isAppearance({ ...paper, googleFonts: { heading: 'A"B' } }), false);
});

test("in-between colors are mixed from the text and the background", () => {
  const vars = themeVars(paper.light, "light");
  assert.equal(vars["--card"], "#f6f1e7");
  assert.equal(vars["--border"], "color-mix(in oklab, #2b2620 9%, #f6f1e7)");
  assert.equal(themeVars(paper.dark, "dark")["--card"], "color-mix(in oklab, #ede6d8 7%, #1c1a17)");
});

test("text on the accent color is whichever of white and near-black reads better", () => {
  assert.equal(textOn("#171717"), "#ffffff");
  assert.equal(textOn("#d9a066"), "#0a0a0a");
  assert.equal(themeVars(paper.light, "light")["--primary-foreground"], "#ffffff");
});

test("contrast is 21 for black on white and 1 for a color on itself, either way round", () => {
  assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
  assert.equal(contrast("#ffffff", "#000000"), contrast("#000000", "#ffffff"));
  assert.equal(contrast("#8a4b2a", "#8a4b2a"), 1);
});

test("every preset is a look the portfolio can draw, with readable text and buttons", () => {
  for (const { name, appearance } of PRESETS) {
    assert.ok(isAppearance(appearance), name);
    for (const mode of ["light", "dark"] as const) {
      const { background, text, accent } = appearance[mode];
      assert.ok(contrast(text, background) >= READABLE_CONTRAST, `${name} ${mode} text`);
      assert.ok(contrast(textOn(accent), accent) >= READABLE_CONTRAST, `${name} ${mode} button`);
    }
  }
});

test("a look with an unknown font, a named color or CSS in a color isn't one", () => {
  assert.equal(isAppearance({ ...paper, font: "comic" }), false);
  assert.equal(isAppearance({ ...paper, radius: "toString" }), false);
  assert.equal(isAppearance({ ...paper, light: { ...paper.light, text: "red" } }), false);
  assert.equal(
    isAppearance({ ...paper, dark: { ...paper.dark, accent: "#fff;}body{display:none" } }),
    false,
  );
  assert.equal(isAppearance(null), false);
  assert.equal(isAppearance({ ...paper, mainViews: ["Map"] }), false);
  const logo = { url: "https://cdn.example/a.png", width: 640, height: 200 };
  assert.equal(isAppearance({ ...paper, siteName: "Atelier", logo, homepage: {} }), true);
  assert.equal(isAppearance({ ...paper, homepage: { tiles: "bottom", align: "left" } }), true);
  assert.equal(isAppearance({ ...paper, homepage: { tiles: "sideways" } }), false);
  assert.equal(isAppearance({ ...paper, logo: { ...logo, url: "javascript:alert(1)" } }), false);
  assert.equal(isAppearance({ ...paper, logo: { ...logo, url: 'https://a/b" onload="x' } }), false);
  assert.equal(isAppearance({ ...paper, siteName: 12 }), false);
  assert.equal(isAppearance({ ...paper, mainViews: ["/grid", "/albums"] }), true);
});

test("two looks are the same only when every part is", () => {
  assert.ok(sameAppearance(paper, structuredClone(paper)));
  assert.equal(sameAppearance(paper, { ...paper, radius: "large" }), false);
  assert.equal(sameAppearance(paper, { ...paper, dark: DEFAULT_APPEARANCE.dark }), false);
});
