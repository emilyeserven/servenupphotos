// Sample answers for the Compare plugin's routes (plugins/compare/be-pipeline/routes.go).
import { FOLDER, pendingSave } from "./shared.mjs";

/** The sample answers for the compare routes, keyed "METHOD /api/path". */
export function compareFixtures() {
  return {
    "PUT /api/compare/marks": ({ body }) => ({
      ...pendingSave(),
      changes: (body?.marks ?? []).map((mark) => ({
        path: `${FOLDER}/compare/${mark.id}.json`,
        before: null,
        after: mark,
      })),
    }),
    "POST /api/compare/near-duplicates": () => ({
      ...pendingSave(),
      photos: 120,
      groups: [{ group: "Near duplicates of Lantern street", photos: [281, 284] }],
    }),
  };
}
