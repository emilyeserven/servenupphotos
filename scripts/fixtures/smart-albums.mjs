// Sample answers for the Smart Albums plugin's routes (plugins/smart-albums/be-pipeline/routes.go).
import { FOLDER, pendingSave } from "./shared.mjs";

/** The answer to saving or removing the japan album's rules: body's rules, or none. */
function japanRules(rules) {
  return {
    ...pendingSave(),
    path: `${FOLDER}/smart-albums/japan.json`,
    data: rules ? { id: "japan", rules } : null,
    before: null,
    changed: true,
  };
}

/** The sample answers for the smart-albums routes, keyed "METHOD /api/path". */
export function smartAlbumsFixtures() {
  return {
    "PUT /api/smart-albums/japan": ({ body }) => japanRules(body?.rules),
    "DELETE /api/smart-albums/japan": () => japanRules(null),
  };
}
