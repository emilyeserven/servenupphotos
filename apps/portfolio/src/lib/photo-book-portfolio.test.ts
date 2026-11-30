import assert from "node:assert/strict";
import { test } from "node:test";
import type { PhotoBook } from "@portfolio/lib/photo-book";
import { isOnPortfolio, setOnPortfolio } from "@portfolio/lib/photo-book-portfolio";

const book: PhotoBook = { id: "korea", name: "Korea", template: "", album: "", pages: [] };

test("setOnPortfolio shows a book on the portfolio and takes it off, leaving the field out", () => {
  const shown = setOnPortfolio(book, true);
  assert.equal(isOnPortfolio(shown), true);
  const hidden = setOnPortfolio(shown, false);
  assert.equal(isOnPortfolio(hidden), false);
  assert.equal("portfolio" in hidden, false);
});
