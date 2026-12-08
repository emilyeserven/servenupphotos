// Sample answers for the Portfolio Appearance page's routes (apps/be-pipeline/internal/httpapi/routes_appearance.go).
import { CDN, FOLDER, pendingSave } from "./shared.mjs";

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

/** The sample answers for the Appearance routes, keyed "METHOD /api/path": the look's save and removal, and a logo's upload. */
export function appearanceFixtures() {
  return {
    "PUT /api/appearance/site": ({ body }) => lookResult({ ...body, id: "site" }),
    "DELETE /api/appearance/site": () => lookResult(null),
    "POST /api/appearance/logo": {
      url: `${CDN}/appearance/originals/3c4d5e6f7a8b-logo.png`,
      width: 640,
      height: 200,
    },
  };
}
