// Sample answers for the routes in routes_cameras.go.
import { FOLDER, added, pendingSave } from "./shared.mjs";

/** The sample answers for the cameras routes, keyed "METHOD /api/path". */
export function camerasFixtures() {
  return {
    "DELETE /api/cameras/x-t5": () => ({
      ...pendingSave(),
      path: `${FOLDER}/cameras/x-t5.json`,
      data: null,
      before: added.cameras[0].data,
      changed: true,
    }),
    "PUT /api/cameras/x-t5": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/cameras/x-t5.json`,
      data: body,
      before: added.cameras[0].data,
      changed: true,
    }),
    "DELETE /api/lensoverrides/xf35mmf2-r-wr": () => ({
      ...pendingSave(),
      path: `${FOLDER}/lensoverrides/xf35mmf2-r-wr.json`,
      data: null,
      before: added.lensoverrides[0].data,
      changed: true,
    }),
    "PUT /api/lensoverrides/xf35mmf2-r-wr": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/lensoverrides/xf35mmf2-r-wr.json`,
      data: body,
      before: added.lensoverrides[0].data,
      changed: true,
    }),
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
