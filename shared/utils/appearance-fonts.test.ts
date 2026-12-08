import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_APPEARANCE } from "#utils/appearance";
import {
  BUILT_IN_FONTS,
  builtInFont,
  familyProblem,
  familyToKeep,
  fontSource,
  shownFamily,
  tidyFamily,
  withBuiltInFont,
  withFontSource,
  withGoogleFont,
} from "#utils/appearance-fonts";

test("a typed name loses its extra spaces", () => {
  assert.equal(tidyFamily("  Playfair   Display "), "Playfair Display");
});

test("only a name Google could list is accepted, and an empty one is no problem", () => {
  assert.equal(familyProblem("Playfair Display"), undefined);
  assert.equal(familyProblem("  "), undefined);
  assert.match(familyProblem("Lobster;}") ?? "", /letters, digits and spaces/);
});

test("setting one font keeps the other, and clearing both leaves no Google Fonts", () => {
  const body = withGoogleFont(DEFAULT_APPEARANCE, "body", " Inter ");
  const both = withGoogleFont(body, "heading", "Lobster");
  assert.deepEqual(both.googleFonts, { body: "Inter", heading: "Lobster" });
  const headingOnly = withGoogleFont(both, "body", "");
  assert.deepEqual(headingOnly.googleFonts, { body: undefined, heading: "Lobster" });
  assert.equal(withGoogleFont(headingOnly, "heading", " ").googleFonts, undefined);
});

test("a field shows what's being typed over the family kept", () => {
  assert.equal(shownFamily(null, undefined), "");
  assert.equal(shownFamily(null, "Inter"), "Inter");
  assert.equal(shownFamily("", "Inter"), "");
});

test("leaving a field keeps a changed, well-formed name and nothing else", () => {
  assert.equal(familyToKeep(null, "Inter"), undefined);
  assert.equal(familyToKeep("Inter ", "Inter"), undefined);
  assert.equal(familyToKeep("Lobster;", "Inter"), undefined);
  assert.equal(familyToKeep("Lobster", "Inter"), "Lobster");
  assert.equal(familyToKeep("", "Inter"), "");
  assert.equal(familyToKeep("", undefined), undefined);
});

test("a part's font is the default until a built-in or Google Font is picked for it", () => {
  assert.equal(fontSource(DEFAULT_APPEARANCE, "body", false), "default");
  assert.equal(fontSource(DEFAULT_APPEARANCE, "heading", false), "default");
  assert.equal(fontSource(DEFAULT_APPEARANCE, "heading", true), "google");
  const serif = withBuiltInFont(DEFAULT_APPEARANCE, "body", "serif");
  assert.equal(fontSource(serif, "body", false), "builtin");
  assert.equal(fontSource(serif, "heading", false), "default");
  assert.equal(builtInFont(serif, "heading"), "serif");
  const google = withGoogleFont(serif, "heading", "Lobster");
  assert.equal(fontSource(google, "heading", false), "google");
});

test("Built-In lists every font but the default, and gives a part the first of them", () => {
  assert.ok(!BUILT_IN_FONTS.includes(DEFAULT_APPEARANCE.font));
  const body = withFontSource(DEFAULT_APPEARANCE, "body", "builtin");
  assert.equal(body.font, BUILT_IN_FONTS[0]);
  const heading = withFontSource(DEFAULT_APPEARANCE, "heading", "builtin");
  assert.equal(heading.headingFont, BUILT_IN_FONTS[0]);
  assert.equal(heading.font, DEFAULT_APPEARANCE.font);
  assert.equal(
    withFontSource(withBuiltInFont(body, "body", "mono"), "body", "builtin").font,
    "mono",
  );
});

test("picking a built-in font or Default takes the part's Google Font off, and Google keeps the look", () => {
  const google = withGoogleFont(
    withGoogleFont(DEFAULT_APPEARANCE, "body", "Inter"),
    "heading",
    "Lobster",
  );
  assert.equal(withFontSource(google, "body", "google"), google);
  const serif = withBuiltInFont(google, "body", "serif");
  assert.equal(serif.font, "serif");
  assert.deepEqual(serif.googleFonts, { body: undefined, heading: "Lobster" });
  const usual = withFontSource(withFontSource(serif, "body", "default"), "heading", "default");
  assert.equal(usual.font, DEFAULT_APPEARANCE.font);
  assert.equal(usual.headingFont, undefined);
  assert.equal(usual.googleFonts, undefined);
});
