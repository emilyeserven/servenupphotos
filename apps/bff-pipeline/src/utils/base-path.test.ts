import assert from "node:assert/strict";
import { test } from "node:test";
import {
  basePrefix,
  isNearMiss,
  matchPrefix,
  normalizeBasePath,
  stripPrefix,
} from "#utils/base-path.js";

test("BASE_URL unset, empty or a slash is the root", () => {
  for (const raw of [undefined, "", " ", "/", "//"]) assert.equal(normalizeBasePath(raw), "/");
});

test("BASE_URL gets one slash at each end, however it was written", () => {
  for (const raw of [
    "photo-pipeline",
    "/photo-pipeline",
    "/photo-pipeline/",
    "//photo-pipeline//",
  ]) {
    assert.equal(normalizeBasePath(raw), "/photo-pipeline/");
  }
  assert.equal(normalizeBasePath("/a//b/"), "/a/b/");
});

test("the prefix is the base path without its last slash", () => {
  assert.equal(basePrefix("/"), "");
  assert.equal(basePrefix("/photo-pipeline/"), "/photo-pipeline");
});

test("a URL under the prefix is routed without it, query and all", () => {
  assert.deepEqual(matchPrefix("/photo-pipeline/", "/photo-pipeline"), {
    kind: "inside",
    url: "/",
  });
  assert.equal(
    stripPrefix("/photo-pipeline/api/photos/pending?x=1", "/photo-pipeline"),
    "/api/photos/pending?x=1",
  );
});

test("the bare prefix is sent to the prefix with a slash, as a path, keeping its query", () => {
  assert.deepEqual(matchPrefix("/photo-pipeline", "/photo-pipeline"), {
    kind: "bare",
    location: "/photo-pipeline/",
  });
  assert.deepEqual(matchPrefix("/photo-pipeline?a=1", "/photo-pipeline"), {
    kind: "bare",
    location: "/photo-pipeline/?a=1",
  });
  assert.equal(stripPrefix("/photo-pipeline", "/photo-pipeline"), "/photo-pipeline");
});

test("a near miss and a URL without the prefix are routed as they came", () => {
  for (const url of [
    "/photo-pipelinefoo",
    "/photo-pipelinefoo/api/health",
    "/",
    "/api/health",
    "/gallery",
  ]) {
    assert.equal(stripPrefix(url, "/photo-pipeline"), url);
  }
  assert.equal(isNearMiss("/photo-pipelinefoo", "/photo-pipeline"), true);
  assert.equal(isNearMiss("/photo-pipeline/", "/photo-pipeline"), false);
  assert.equal(isNearMiss("/gallery", "/photo-pipeline"), false);
});

test("at the root nothing is stripped, redirected or a near miss", () => {
  assert.deepEqual(matchPrefix("/api/health", ""), { kind: "outside" });
  assert.equal(stripPrefix("/photo-pipeline/x", ""), "/photo-pipeline/x");
  assert.equal(isNearMiss("/photo-pipelinefoo", ""), false);
});
