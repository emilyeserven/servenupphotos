import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  type DriveImport,
  IDLE_DRIVE_IMPORT,
  driveImportSummary,
  skippedSummary,
} from "@/lib/drive-import";

const files = [
  { id: "1a", name: "DSCF4800.jpg" },
  { id: "1b", name: "DSCF4901.jpg" },
  { id: "1c", name: "DSCF5012.jpg" },
];

const at = (extra: Partial<DriveImport>): DriveImport => ({
  ...IDLE_DRIVE_IMPORT,
  files,
  ...extra,
});

describe("driveImportSummary", () => {
  it("says nothing before an import starts", () => {
    assert.equal(driveImportSummary(IDLE_DRIVE_IMPORT), "");
  });

  it("counts the photo being downloaded", () => {
    assert.equal(
      driveImportSummary(at({ step: "downloading", added: 1 })),
      "Downloading 2 of 3 photos from Google Drive…",
    );
  });

  it("says how many were added and how many failed", () => {
    const failures = [{ file: { id: "1c", name: "DSCF5012.jpg" }, error: "Try again later." }];
    assert.equal(
      driveImportSummary(at({ step: "done", added: 3 })),
      "Added 3 photos to the queue.",
    );
    assert.equal(
      driveImportSummary(at({ step: "done", added: 2, failures })),
      "Added 2 of 3 photos to the queue. 1 couldn't be downloaded.",
    );
  });

  it("says when the link has no JPEGs", () => {
    assert.equal(
      driveImportSummary(at({ step: "done", files: [] })),
      "No JPEG photos at that link.",
    );
  });
});

describe("skippedSummary", () => {
  it("names what was left out", () => {
    assert.equal(skippedSummary([]), "");
    assert.equal(skippedSummary(["notes.txt"]), "Left out 1 that isn't a JPEG: notes.txt.");
    assert.equal(
      skippedSummary(["notes.txt", "Raw (folder)"]),
      "Left out 2 that aren't JPEGs: notes.txt, Raw (folder).",
    );
  });
});
