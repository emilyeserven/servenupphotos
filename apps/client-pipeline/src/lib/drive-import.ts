import type { DriveFile } from "@/api/drive";
import { count } from "@portfolio/lib/words";

/** Where a Google Drive import is: reading the link, downloading its photos, or finished. */
export type DriveImportStep = "idle" | "listing" | "downloading" | "done" | "failed";

/** A photo from Google Drive that couldn't be downloaded, and why. */
export interface DriveFailure {
  file: DriveFile;
  error: string;
}

/** How a Google Drive import is going, as Bulk Upload's From Google Drive shows it. */
export interface DriveImport {
  step: DriveImportStep;
  /** The JPEGs found at the link. */
  files: DriveFile[];
  /** The names of what's at the link that isn't a JPEG, which isn't downloaded. */
  skipped: string[];
  /** How many of `files` are downloaded and in the upload queue. */
  added: number;
  /** The photos that couldn't be downloaded. */
  failures: DriveFailure[];
  /** Why the link couldn't be read, when `step` is `failed`. */
  error?: string;
}

/** A Google Drive import that hasn't started. */
export const IDLE_DRIVE_IMPORT: DriveImport = {
  step: "idle",
  files: [],
  skipped: [],
  added: 0,
  failures: [],
};

function photos(n: number): string {
  return count(n, "photo");
}

/**
 * A sentence on how the import is going, such as "Downloading 3 of 12 photos from Google Drive…"
 * or "Added 11 of 12 photos to the queue. 1 couldn't be downloaded.". Empty before it starts and
 * after a link that couldn't be read, whose error says why.
 */
export function driveImportSummary(state: DriveImport): string {
  const total = state.files.length;
  const done = state.added + state.failures.length;
  switch (state.step) {
    case "listing":
      return "Reading the Google Drive link…";
    case "downloading":
      return `Downloading ${Math.min(done + 1, total)} of ${photos(total)} from Google Drive…`;
    case "done": {
      if (total === 0) return "No JPEG photos at that link.";
      const failed = state.failures.length;
      const added = `Added ${state.added === total ? photos(total) : `${state.added} of ${photos(total)}`} to the queue.`;
      return failed > 0 ? `${added} ${failed} couldn't be downloaded.` : added;
    }
    default:
      return "";
  }
}

/** A sentence naming what was left out, such as "Left out 2 that aren't JPEGs: notes.txt, Raw (folder).". */
export function skippedSummary(skipped: string[]): string {
  if (skipped.length === 0) return "";
  const verb = skipped.length === 1 ? "isn't a JPEG" : "aren't JPEGs";
  return `Left out ${skipped.length} that ${verb}: ${skipped.join(", ")}.`;
}
