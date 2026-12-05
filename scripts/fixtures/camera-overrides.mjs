// Sample answers for the Camera Overrides plugin's routes (plugins/camera-overrides/be-pipeline).
import { FOLDER, added, pendingSave } from "./shared.mjs";

/** The sample answers for saving and removing a camera or lens override, keyed "METHOD /api/path". */
export function cameraOverridesFixtures() {
  return {
    "DELETE /api/camera-overrides/cameras/x-t5": () => ({
      ...pendingSave(),
      path: `${FOLDER}/camera-overrides/x-t5.json`,
      data: null,
      before: added.cameras[0].data,
      changed: true,
    }),
    "PUT /api/camera-overrides/cameras/x-t5": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/camera-overrides/x-t5.json`,
      data: body,
      before: added.cameras[0].data,
      changed: true,
    }),
    "DELETE /api/camera-overrides/lenses/xf35mmf2-r-wr": () => ({
      ...pendingSave(),
      path: `${FOLDER}/camera-overrides-lenses/xf35mmf2-r-wr.json`,
      data: null,
      before: added.lensoverrides[0].data,
      changed: true,
    }),
    "PUT /api/camera-overrides/lenses/xf35mmf2-r-wr": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/camera-overrides-lenses/xf35mmf2-r-wr.json`,
      data: body,
      before: added.lensoverrides[0].data,
      changed: true,
    }),
  };
}
