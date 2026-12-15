import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import type { FastifyInstance } from "fastify";

/** The paths the fake backend was asked for, in order. */
const asked: string[] = [];

/** A stand-in for the Go backend: answers /health and /photos/pending, and a JSON 404 otherwise. */
const backend = createServer((req, res) => {
  asked.push(req.url ?? "");
  const known = req.url === "/health" || req.url?.startsWith("/photos/pending");
  res.writeHead(known ? 200 : 404, { "content-type": "application/json" });
  res.end(JSON.stringify(known ? { path: req.url } : { message: "no such route" }));
});

/** A built client: index.html and one hashed script, long enough to be gzipped. */
function clientDist(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "bff-base-path-"));
  mkdirSync(path.join(dir, "assets"));
  writeFileSync(path.join(dir, "index.html"), "<!doctype html><title>Photo Pipeline</title>");
  writeFileSync(
    path.join(dir, "assets", "index-abc123.js"),
    `console.log(${JSON.stringify("x".repeat(4096))});`,
  );
  return dir;
}

/** Builds the BFF at basePath against the fake backend. */
async function bff(basePath: string): Promise<FastifyInstance> {
  // env.ts reads API_URL when it's first imported, so it's set before the app is.
  process.env.API_URL = `http://127.0.0.1:${(backend.address() as AddressInfo).port}`;
  const { buildApp } = await import("#app");
  return buildApp({ clientDist: clientDist(), basePath, logger: false });
}

before(() => new Promise<void>((done) => backend.listen(0, "127.0.0.1", done)));
after(() => new Promise<void>((done) => backend.close(() => done())));

describe("served under /photo-pipeline/", () => {
  let app: FastifyInstance;
  before(async () => {
    app = await bff("/photo-pipeline/");
  });
  after(() => app.close());

  test("the sub-path's root is the page, checked each time", async () => {
    const res = await app.inject("/photo-pipeline/");
    assert.equal(res.statusCode, 200);
    assert.match(res.body, /Photo Pipeline/);
    assert.equal(res.headers["cache-control"], "no-cache");
  });

  test("a deep link under the sub-path is the page", async () => {
    const res = await app.inject("/photo-pipeline/gallery/2024?photo=3");
    assert.equal(res.statusCode, 200);
    assert.match(res.body, /Photo Pipeline/);
  });

  test("an asset under the sub-path is kept for good and gzipped", async () => {
    const res = await app.inject({
      url: "/photo-pipeline/assets/index-abc123.js",
      headers: { "accept-encoding": "gzip" },
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers["cache-control"], "public, max-age=31536000, immutable");
    assert.equal(res.headers["content-encoding"], "gzip");
  });

  test("health answers under the sub-path", async () => {
    const res = await app.inject("/photo-pipeline/api/health");
    assert.deepEqual(res.json(), { status: "ok", bff: "ok", backend: "ok" });
  });

  test("the relay asks the backend for its own path, with or without the sub-path", async () => {
    asked.length = 0;
    const prefixed = await app.inject("/photo-pipeline/api/photos/pending?x=1");
    const plain = await app.inject("/api/photos/pending?x=1");
    assert.deepEqual(asked, ["/photos/pending?x=1", "/photos/pending?x=1"]);
    assert.equal(prefixed.body, plain.body);
  });

  test("an unknown API route is the backend's JSON 404, never the page", async () => {
    for (const url of ["/photo-pipeline/api/nope", "/api/nope"]) {
      const res = await app.inject(url);
      assert.equal(res.statusCode, 404);
      assert.deepEqual(res.json(), { message: "no such route" });
    }
  });

  test("the bare sub-path is sent on to it with a slash, by path", async () => {
    const res = await app.inject("/photo-pipeline");
    assert.equal(res.statusCode, 302);
    assert.equal(res.headers.location, "/photo-pipeline/");
    const withQuery = await app.inject("/photo-pipeline?a=1");
    assert.equal(withQuery.headers.location, "/photo-pipeline/?a=1");
  });

  test("a near miss of the sub-path isn't the app", async () => {
    const res = await app.inject("/photo-pipelinefoo");
    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.json(), { message: "Not found" });
  });

  test("without the sub-path, the root and the API answer as before", async () => {
    assert.match((await app.inject("/")).body, /Photo Pipeline/);
    assert.deepEqual((await app.inject("/api/health")).json(), {
      status: "ok",
      bff: "ok",
      backend: "ok",
    });
  });
});

describe("served at the root (BASE_URL unset)", () => {
  let app: FastifyInstance;
  before(async () => {
    app = await bff("/");
  });
  after(() => app.close());

  test("pages, assets and the API answer as before", async () => {
    assert.match((await app.inject("/gallery")).body, /Photo Pipeline/);
    const asset = await app.inject("/assets/index-abc123.js");
    assert.equal(asset.headers["cache-control"], "public, max-age=31536000, immutable");
    assert.deepEqual((await app.inject("/api/health")).json(), {
      status: "ok",
      bff: "ok",
      backend: "ok",
    });
    assert.equal((await app.inject("/api/nope")).statusCode, 404);
  });

  test("a path that only looks like a sub-path is a page like any other", async () => {
    assert.match((await app.inject("/photo-pipeline")).body, /Photo Pipeline/);
    assert.match((await app.inject("/photo-pipelinefoo")).body, /Photo Pipeline/);
  });
});
