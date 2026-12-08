import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_APPEARANCE } from "#utils/appearance";
import {
  familyProblem,
  familyToKeep,
  fontChoice,
  shownFamily,
  tidyFamily,
  withFontChoice,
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

test("the picker shows Google Fonts once a look names one or its fields are open", () => {
  assert.equal(fontChoice(DEFAULT_APPEARANCE, false), DEFAULT_APPEARANCE.font);
  assert.equal(fontChoice(DEFAULT_APPEARANCE, true), "google");
  assert.equal(fontChoice(withGoogleFont(DEFAULT_APPEARANCE, "body", "Inter"), false), "google");
});

test("choosing a built-in font takes the Google Fonts off, and choosing Google keeps the look", () => {
  const google = withGoogleFont(DEFAULT_APPEARANCE, "body", "Inter");
  assert.equal(withFontChoice(google, "google"), google);
  const serif = withFontChoice(google, "serif");
  assert.equal(serif.font, "serif");
  assert.equal(serif.googleFonts, undefined);
});
