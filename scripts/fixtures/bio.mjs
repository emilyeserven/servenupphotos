// Sample answers for the Bio plugin's routes (plugins/bio/be-pipeline/bio_routes.go).
import { CDN, FOLDER, added, pendingSave } from "./shared.mjs";

/** The sample answers for the Bio routes, keyed "METHOD /api/path": a save and a self-portrait's upload. */
export function bioFixtures() {
  return {
    "PUT /api/bio/bio": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/bio/bio.json`,
      data: { ...body, id: "bio" },
      before: added.bio[0].data,
      changed: true,
    }),
    "POST /api/bio/portrait": {
      image: `${CDN}/bio/2b3c4d5e6f7a-portrait.webp`,
      small: `${CDN}/bio/2b3c4d5e6f7a-portrait-small.webp`,
      width: 1800,
      height: 1200,
    },
  };
}
