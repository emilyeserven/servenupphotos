import { mutationOptions } from "@tanstack/react-query";
import { post } from "#queries/request";
import type { PendingSave } from "#queries/scan-changes";

/** What Album Suggestions saves once reviewed: the new albums to make and each photo's albums. */
export interface AlbumSuggestions {
  /** The albums to make; hidden ones start hidden on the portfolio. */
  newAlbums: {
    id: string;
    name: string;
    description: string;
    parent?: string;
    hidden?: boolean;
  }[];
  photos: { path: string; albums: string[] }[];
}

interface AlbumSuggestionsResult extends PendingSave {
  /** How many albums were made. */
  newAlbums: number;
  /** How many photo files were put in albums. */
  photos: number;
}

/** The album and photo files an Album Suggestions save changed, as changes over the combined lists. */
function albumChanges(result: PendingSave) {
  return result.changes.map((change) => ({
    kind: change.path.includes("/albums/") ? ("albums" as const) : ("photos" as const),
    ...change,
  }));
}

/**
 * The mutation options that POST new albums and each photo's albums to `url`, which makes the albums
 * and puts each photo in its albums as changes waiting for Commit.
 */
export function albumsSaveMutation(url: string) {
  return mutationOptions({
    mutationKey: ["album-suggestions", "apply", url],
    meta: {
      saves: true,
      changes: (result) => albumChanges(result as PendingSave),
    },
    mutationFn: (save: AlbumSuggestions) => post<AlbumSuggestionsResult>(url, save),
  });
}

/**
 * Makes the new albums and puts each photo in its albums, as changes waiting for Commit, through
 * the host's route, which works with the Albums plugin off (Shared Likes, Import Book).
 */
export const applyAlbumSuggestionsMutation = albumsSaveMutation("/api/data/album-suggestions");
