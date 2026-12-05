// Sample answers for the Compare plugin's routes (plugins/compare/be-pipeline/routes.go).
import { FOLDER, pendingSave } from "./shared.mjs";

/** The change saving a group file makes, as the backend answers it. */
const savedGroup = (group) => ({
  path: `${FOLDER}/compare/${group.id}.json`,
  before: null,
  after: group,
});

/** The change removing a group file makes, as the backend answers it. */
const removedGroup = (id) => ({
  path: `${FOLDER}/compare/${id}.json`,
  before: { id },
  after: null,
});

/** The sample answers for the compare routes, keyed "METHOD /api/path". */
export function compareFixtures() {
  return {
    "PUT /api/compare/groups": ({ body = {} }) => ({
      ...pendingSave(),
      changes: [...(body.groups ?? []).map(savedGroup), ...(body.removed ?? []).map(removedGroup)],
    }),
    "POST /api/compare/near-duplicates": () => ({
      ...pendingSave(),
      photos: 120,
      groups: [
        {
          id: "near-duplicates-of-lantern-street",
          group: "Near duplicates of Lantern street",
          photos: [281, 284],
        },
      ],
    }),
  };
}
