// Sample answers for the Custom Lenses plugin's routes (plugins/lenses/be-pipeline): saving and removing a custom lens.
import { FOLDER, added, pendingSave } from "./shared.mjs";

/** The sample answers for the custom lens routes, keyed "METHOD /api/path". */
export function lensesFixtures() {
  return {
    "DELETE /api/lenses/7artisans-12mm-f2-8": () => ({
      ...pendingSave(),
      path: `${FOLDER}/lenses/7artisans-12mm-f2-8.json`,
      data: null,
      before: added.lenses[0].data,
      changed: true,
    }),
    "PUT /api/lenses/7artisans-12mm-f2-8": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/lenses/7artisans-12mm-f2-8.json`,
      data: body,
      before: added.lenses[0].data,
      changed: true,
    }),
  };
}
