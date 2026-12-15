import assert from "node:assert/strict";
import { test } from "node:test";
import { apiUrl, prefixApiUrl } from "#utils/base-path";

test("an API address gets the sub-path in front", () => {
  assert.equal(
    prefixApiUrl("/api/photos/pending", "/photo-pipeline"),
    "/photo-pipeline/api/photos/pending",
  );
  assert.equal(prefixApiUrl("/api?x=1", "/photo-pipeline"), "/photo-pipeline/api?x=1");
  assert.equal(prefixApiUrl("/api", "/photo-pipeline"), "/photo-pipeline/api");
});

test("any other URL, or one already under the sub-path, is left as it was", () => {
  for (const url of [
    "https://cdn.servenupphotos.net/photos/a-small.webp",
    "/apiary",
    "/gallery",
    "/photo-pipeline/api/health",
    "blob:http://localhost/1",
  ]) {
    assert.equal(prefixApiUrl(url, "/photo-pipeline"), url);
  }
});

test("at the root, and in tests, API addresses stay as they are", () => {
  assert.equal(prefixApiUrl("/api/upload", ""), "/api/upload");
  assert.equal(apiUrl("/api/upload"), "/api/upload");
});
