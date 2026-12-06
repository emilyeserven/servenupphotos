// Sample answers for the Gear Pictures plugin's routes (plugins/gear-photos/be-pipeline/gear_routes.go).
import { FOLDER, added, pendingSave } from "./shared.mjs";

/** The sample answers for the gear-photos routes, keyed "METHOD /api/path". */
export function gearPhotosFixtures() {
  return {
    "POST /api/gear-photos/image": {
      key: "gear-photos/originals/6f7e8d9c0b1a-lens.jpg",
      url: "https://cdn.servenupphotos.net/gear-photos/originals/6f7e8d9c0b1a-lens.jpg",
      width: 1200,
      height: 800,
      subject: { x: 0.55, y: 0.15, width: 0.3, height: 0.4 },
    },
    "POST /api/gear-photos/crop": {
      key: "gear-photos/7a8b9c0d1e2f-lens.webp",
      url: "https://cdn.servenupphotos.net/gear-photos/7a8b9c0d1e2f-lens.webp",
    },
    "DELETE /api/gear-photos/camera-fujifilm-x-t5": () => ({
      ...pendingSave(),
      path: `${FOLDER}/gear-photos/camera-fujifilm-x-t5.json`,
      data: null,
      before: added.gearphotos[0].data,
      changed: true,
    }),
    "PUT /api/gear-photos/camera-fujifilm-x-t5": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/gear-photos/camera-fujifilm-x-t5.json`,
      data: body,
      before: added.gearphotos[0].data,
      changed: true,
    }),
  };
}
