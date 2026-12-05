import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type FontFaceSource,
  firstFontUrl,
  fontsUsedBy,
  parseUnicodeRange,
  withFontSrc,
} from "#routes/books/$id/-utils/photo-book-pdf-fonts";

test("parseUnicodeRange reads single letters, ranges and wildcards", () => {
  assert.deepEqual(parseUnicodeRange("U+0600-06FF, U+25ee8,u+4??"), [
    [0x600, 0x6ff],
    [0x25ee8, 0x25ee8],
    [0x400, 0x4ff],
  ]);
  assert.deepEqual(parseUnicodeRange(""), [[0, 0x10ffff]]);
});

const faces: FontFaceSource[] = [
  { family: "Noto Sans JP", unicodeRange: "U+0000-00FF, U+2013", url: "http://p/jp-latin.woff2" },
  { family: "Noto Sans JP", unicodeRange: "U+3040-309F", url: "http://p/jp-kana.woff2" },
  { family: "Noto Sans JP", unicodeRange: "U+4E00-4E10", url: "http://p/jp-kanji.woff2" },
  { family: "Noto Sans KR", unicodeRange: "U+AC00-D7A3", url: "http://p/kr.woff2" },
  { family: "Book Arabic", unicodeRange: "U+0600-06FF", url: "http://p/arabic.woff2" },
  { family: "Manrope Variable", unicodeRange: "U+0000-00FF", url: "http://p/manrope.woff2" },
];

test("fontsUsedBy finds the book fonts holding the text's letters", () => {
  assert.deepEqual(fontsUsedBy(faces, "Kyoto – きょうと"), ["http://p/jp-kana.woff2"]);
  assert.deepEqual(fontsUsedBy(faces, "경복궁 and 一"), [
    "http://p/jp-kanji.woff2",
    "http://p/kr.woff2",
  ]);
  // Latin letters are the computer's Helvetica, and the app's own font is never sent.
  assert.deepEqual(fontsUsedBy(faces, "Shibuya"), []);
});

test("firstFontUrl and withFontSrc swap a face's files for one sent with the page", () => {
  const src =
    'url("/assets/jp-400.woff2") format("woff2"), url("/assets/jp-400.woff") format("woff")';
  assert.equal(firstFontUrl(src), "/assets/jp-400.woff2");
  assert.equal(firstFontUrl('local("Noto Sans Arabic"), url(a.woff2)'), "a.woff2");
  assert.equal(firstFontUrl('local("Noto Sans Arabic")'), null);
  assert.equal(
    withFontSrc(
      `@font-face { font-family: "Noto Sans JP"; src: ${src}; font-weight: 400; }`,
      "data:font/woff2;base64,AA",
    ),
    '@font-face { font-family: "Noto Sans JP"; src: url("data:font/woff2;base64,AA"); font-weight: 400; }',
  );
});
