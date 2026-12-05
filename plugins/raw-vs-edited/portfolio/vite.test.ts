import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { shownOriginals } from "#vite";

/** A repository folder with these files, by their path from its root. */
function repo(files: Record<string, unknown>): string {
  const root = mkdtempSync(path.join(tmpdir(), "raw-vs-edited-"));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), JSON.stringify(content));
  }
  return root;
}

const DATA = "apps/portfolio/src/data";
const area = { x: 1, y: 2, width: 3, height: 4, blocks: 8 };
const images = {
  full: "https://cdn/o.jpg",
  key: "photos/o.jpg",
  small: "https://cdn/o-small.webp",
};

test("only originals marked to show, saved against their photo's areas, are given, without their JPEG or key", () => {
  const root = repo({
    [`${DATA}/photos/ALLPHOTOS.json`]: [{ id: 1 }, { id: 2, faces: [area] }, { id: 3 }],
    [`${DATA}/raw-vs-edited/RAWVSEDITED.json`]: [
      {
        id: 1,
        width: 6,
        height: 4,
        images,
        showOnPortfolio: true,
        crop: { x: 0, y: 0, width: 6, height: 4 },
      },
      // Its photo's faces were pixelated since its areas were saved.
      { id: 2, width: 6, height: 4, images, showOnPortfolio: true, matchedFaces: [] },
      // Not marked to show.
      { id: 3, width: 6, height: 4, images },
      // Its photo is gone.
      { id: 4, width: 6, height: 4, images, showOnPortfolio: true },
    ],
  });
  assert.deepEqual(shownOriginals(root), {
    "1": {
      width: 6,
      height: 4,
      images: { small: "https://cdn/o-small.webp" },
      crop: { x: 0, y: 0, width: 6, height: 4 },
      showOnPortfolio: true,
    },
  });
});

test("the local copies win, and missing files give no originals", () => {
  assert.deepEqual(shownOriginals(repo({})), {});
  const root = repo({
    [`${DATA}/photos/ALLPHOTOS.json`]: [{ id: 1 }],
    [`${DATA}/photos/ALLPHOTOS.local.json`]: [{ id: 5 }],
    [`${DATA}/raw-vs-edited/RAWVSEDITED.json`]: [
      { id: 1, width: 1, height: 1, images, showOnPortfolio: true },
    ],
    [`${DATA}/raw-vs-edited/RAWVSEDITED.local.json`]: [
      { id: 5, width: 1, height: 1, images, showOnPortfolio: true },
    ],
  });
  assert.deepEqual(Object.keys(shownOriginals(root)), ["5"]);
});
