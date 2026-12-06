// Sample answers for the Album Layouts plugin's routes (plugins/album-layouts/be-pipeline/plugin.go).
import { FOLDER, pendingSave } from "./shared.mjs";

/** The answer to saving or removing the homepage-spotlight album's covers and layout: body's, or none. */
function spotlightLayout(body) {
  return {
    ...pendingSave(),
    path: `${FOLDER}/album-layouts/homepage-spotlight.json`,
    data: body ? { id: "homepage-spotlight", covers: [], layout: [], ...body } : null,
    before: null,
    changed: true,
  };
}

/** The sample answers for the album-layouts routes, keyed "METHOD /api/path". */
export function albumLayoutsFixtures() {
  return {
    "PUT /api/album-layouts/homepage-spotlight": ({ body }) => spotlightLayout(body ?? {}),
    "DELETE /api/album-layouts/homepage-spotlight": () => spotlightLayout(null),
  };
}
