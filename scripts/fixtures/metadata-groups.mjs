// Sample answers for the Metadata Groups plugin's routes (plugins/metadata-groups/be-pipeline).
import { FOLDER, added, pendingSave } from "./shared.mjs";

/** The sample answers for saving and removing a metadata group, keyed "METHOD /api/path". */
export function metadataGroupsFixtures() {
  return {
    "PUT /api/metadata-groups/lens-brands": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/metadata-groups/lens-brands.json`,
      data: body,
      before: added.metainfo[2].data,
      changed: true,
    }),
    "DELETE /api/metadata-groups/iso-high": () => ({
      ...pendingSave(),
      path: `${FOLDER}/metadata-groups/iso-high.json`,
      data: null,
      before: added.metainfo[1].data,
      changed: true,
    }),
  };
}
