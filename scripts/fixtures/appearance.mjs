// Sample answers for the Appearance plugin's routes (plugins/appearance/be-pipeline/appearance.go).
import { FOLDER, pendingSave } from "./shared.mjs";

/** What saving or removing the look answers: the file after, with nothing there before. */
function lookResult(data) {
  return {
    ...pendingSave(),
    path: `${FOLDER}/appearance/site.json`,
    data,
    before: null,
    changed: true,
  };
}

/** The sample answers for the Appearance routes, keyed "METHOD /api/path": the look's save and removal. */
export function appearanceFixtures() {
  return {
    "PUT /api/appearance/site": ({ body }) => lookResult({ ...body, id: "site" }),
    "DELETE /api/appearance/site": () => lookResult(null),
  };
}
