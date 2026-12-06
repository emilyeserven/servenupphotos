import { mutationOptions } from "@tanstack/react-query";
import { put } from "@servenup/client-pipeline/src/queries/request";
import type { PendingSave } from "@servenup/client-pipeline/src/queries/scan-changes";

/** One genre as Reorganize Genres arranges it; its ID never changes, so its photos keep it. */
export interface GenreTreeEntry {
  id: string;
  /** Its name as shown, such as "Traditional architecture". */
  name: string;
  /** The ID of the genre it's a subgenre of, such as "architecture", or "" at the top level. */
  parent: string;
}

/** What a Reorganize Genres save did; nothing is saved when no genre file changed. */
export interface GenreTreeResult extends PendingSave {
  /** How many genre files changed; the others already had it. */
  files: number;
}

/**
 * Saves `genres`, every genre in its new order, as each genre file's order, parent and name, as
 * changes waiting for Commit.
 */
export const setGenreTreeMutation = mutationOptions({
  mutationKey: ["genres", "tree"],
  meta: {
    saves: (result) => (result as GenreTreeResult).files > 0,
    changes: (result) =>
      (result as GenreTreeResult).changes.map((change) => ({ kind: "genres" as const, ...change })),
  },
  mutationFn: (genres: GenreTreeEntry[]) => put<GenreTreeResult>("/api/genres/tree", { genres }),
});
