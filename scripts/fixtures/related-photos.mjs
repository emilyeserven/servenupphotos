// Sample answers for the Related Photos plugin's routes (plugins/related-photos/be-pipeline/routes.go).
import { FOLDER, pendingSave } from "./shared.mjs";

/** The sample answers for the related-photos routes, keyed "METHOD /api/path". */
export function relatedPhotosFixtures() {
  return {
    "POST /api/related-photos/find": () => ({ ...pendingSave(), photoFiles: 368, saved: 361 }),
    // Saving the picks of photo 281, the Amsterdam canal the screenshots choose.
    "PUT /api/related-photos/281": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/related-photos/281.json`,
      data: { id: 281, picked: body.ids, notes: body.notes, similar: [] },
      before: null,
      changed: true,
    }),
  };
}
