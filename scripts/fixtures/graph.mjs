// Sample answers for the routes in the Graph plugin (plugins/graph/be-pipeline).
import { FOLDER, added, pendingSave } from "./shared.mjs";

/** The sample answers for the Graph plugin's routes, keyed "METHOD /api/path". */
export function graphFixtures() {
  return {
    "DELETE /api/graph/time-of-day": () => ({
      ...pendingSave(),
      path: `${FOLDER}/graph/time-of-day.json`,
      data: null,
      before: added.graph[2].data,
      changed: true,
    }),
    "PUT /api/graph/time-of-day": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/graph/time-of-day.json`,
      data: body,
      before: added.graph[2].data,
      changed: true,
    }),
  };
}
