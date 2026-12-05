import { post } from "#queries/request";
import type { PendingSave } from "#queries/scan-changes";

/** What giving photos perceptual hashes saved, waiting for Commit. */
export interface PerceptualHashesResult extends PendingSave {
  /** How many photo files were looked through. */
  photos: number;
  /** How many got a perceptual hash, and how many couldn't, such as one without a Small version. */
  hashed: number;
  hashFailed: number;
}

/**
 * Gives every photo without a perceptual hash one, from its Small version, as changes waiting for
 * Commit, so a plugin can tell which photos look nearly the same.
 */
export function fillPerceptualHashes(): Promise<PerceptualHashesResult> {
  return post<PerceptualHashesResult>("/api/data/perceptual-hashes", {});
}
