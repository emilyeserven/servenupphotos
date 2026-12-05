import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { driveLinkProblem, withDriveLink } from "#routes/books/$id/-utils/photo-book-drive";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";

const book = {
  id: "korea-2026",
  name: "Korea 2026",
  template: "",
  album: "",
  pages: [],
} as PhotoBook;

describe("driveLinkProblem", () => {
  it("allows no link and https Drive links", () => {
    assert.equal(driveLinkProblem(""), "");
    assert.equal(driveLinkProblem("  "), "");
    assert.equal(driveLinkProblem(" https://drive.google.com/file/d/1AbC/view "), "");
    assert.equal(driveLinkProblem("https://docs.google.com/uc?id=1AbC"), "");
  });

  it("refuses other links", () => {
    for (const link of [
      "http://drive.google.com/x",
      "https://example.com/drive",
      "drive.google.com/x",
      "javascript:alert(1)",
    ]) {
      assert.notEqual(driveLinkProblem(link), "", link);
    }
  });
});

describe("withDriveLink", () => {
  it("sets the link trimmed", () => {
    assert.equal(
      withDriveLink(book, " https://drive.google.com/drive/folders/1AbC ").driveLink,
      "https://drive.google.com/drive/folders/1AbC",
    );
  });

  it("takes an empty link off", () => {
    const linked = { ...book, driveLink: "https://drive.google.com/drive/folders/1AbC" };
    assert.equal("driveLink" in withDriveLink(linked, " "), false);
  });
});
