import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { type MovedPage, movedPageTarget } from "#utils/moved-pages";

describe("movedPageTarget", () => {
  const moved: MovedPage[] = [
    ["/photo-book?book=$id", "/books/$id"],
    ["/photo-book", "/books"],
    ["/tag-data", "/tags/tools/bulk-tagging"],
    ["/tag-data/$section", "/tags/tools/$section"],
    ["/timeline-labels", "/trips?tab=trips"],
    ["/trip-lines/trips/$", "/trips/trip/$"],
    ["/trip-lines/$", "/trips/$"],
  ];

  it("opens an old address where the page is now, keeping its search", () => {
    assert.deepEqual(movedPageTarget("/photo-book", { sort: "name" }, moved), {
      to: "/books",
      search: { sort: "name" },
    });
  });

  it("matches with or without a trailing slash", () => {
    assert.equal(movedPageTarget("/tag-data/", {}, moved)?.to, "/tags/tools/bulk-tagging");
  });

  it("carries a path part over", () => {
    assert.equal(
      movedPageTarget("/tag-data/tag-pruning", {}, moved)?.to,
      "/tags/tools/tag-pruning",
    );
  });

  it("carries the rest of the path over for a trailing $", () => {
    assert.equal(movedPageTarget("/trip-lines/2026-11-03", {}, moved)?.to, "/trips/2026-11-03");
    assert.equal(movedPageTarget("/trip-lines/trips/japan", {}, moved)?.to, "/trips/trip/japan");
    assert.equal(movedPageTarget("/trip-lines/a/b c", {}, moved)?.to, "/trips/a/b%20c");
    assert.equal(movedPageTarget("/trip-lines", {}, moved), undefined);
  });

  it("puts a search key the old address names into the path, and drops it from the search", () => {
    assert.deepEqual(movedPageTarget("/photo-book", { book: "japan", x: "1" }, moved), {
      to: "/books/japan",
      search: { x: "1" },
    });
  });

  it("skips an old address whose search key is missing or empty", () => {
    assert.equal(movedPageTarget("/photo-book", { book: "" }, moved)?.to, "/books");
  });

  it("adds the new address's own search", () => {
    assert.deepEqual(movedPageTarget("/timeline-labels", {}, moved)?.search, { tab: "trips" });
  });

  it("leaves an address that didn't move alone", () => {
    assert.equal(movedPageTarget("/photo-book/more", {}, moved), undefined);
    assert.equal(movedPageTarget("/gallery", {}, moved), undefined);
    assert.equal(movedPageTarget("/", {}, moved), undefined);
  });
});
