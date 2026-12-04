import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { readBio } from "./vite.ts";

/** A repository folder with these files, by their path from its root. */
function repo(files: Record<string, unknown>): string {
  const root = mkdtempSync(path.join(tmpdir(), "bio-"));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), JSON.stringify(content));
  }
  return root;
}

const DATA = "apps/portfolio/src/data";
const portrait = {
  image: "https://cdn/a.webp",
  small: "https://cdn/a-small.webp",
  width: 2,
  height: 1,
  alt: "Me",
};

test("the bio's portfolio photos become their IDs, in order, and a gone photo is left out", () => {
  const root = repo({
    [`${DATA}/photos/a.json`]: { id: 12 },
    [`${DATA}/bio/ALLBIO.json`]: [
      {
        id: "bio",
        text: "Hi",
        photos: [
          { photo: `${DATA}/photos/gone.json` },
          { portrait },
          { photo: `${DATA}/photos/a.json` },
        ],
      },
    ],
  });
  assert.deepEqual(readBio(root), { text: "Hi", photos: [{ portrait }, { photo: 12 }] });
});

test("the local copy wins over the committed bio", () => {
  const root = repo({
    [`${DATA}/bio/ALLBIO.json`]: [{ id: "bio", text: "Committed", photos: [] }],
    [`${DATA}/bio/ALLBIO.local.json`]: [{ id: "bio", text: "Local", photos: [] }],
  });
  assert.equal(readBio(root).text, "Local");
});

test("no bio file, or an empty list, is an empty bio", () => {
  assert.deepEqual(readBio(repo({})), { text: "", photos: [] });
  assert.deepEqual(readBio(repo({ [`${DATA}/bio/ALLBIO.json`]: [] })), { text: "", photos: [] });
});
