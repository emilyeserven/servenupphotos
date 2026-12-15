// Sample answers for the Albums plugin's routes (plugins/albums/be-pipeline/suggest.go).
import { albumPick, albumSuggestionsPreview } from "./data-helpers.mjs";
import { pendingSave } from "./shared.mjs";

/** The sample answers for Album Suggestions' pick, preview and save, keyed "METHOD /api/path". */
export function albumsFixtures() {
  return {
    "POST /api/albums/suggestions/pick": ({ body }) => albumPick(body?.count),
    "POST /api/albums/suggestions/preview": () => albumSuggestionsPreview(),
    "POST /api/albums/suggestions": () => ({ ...pendingSave(), newAlbums: 1, photos: 5 }),
  };
}
