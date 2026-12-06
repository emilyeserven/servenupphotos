// Sample answers for the Instagram plugin's routes (plugins/instagram/be-pipeline/routes.go).
import { FOLDER, added, pendingSave } from "./shared.mjs";

/** The Not Stored post the screenshots save and remove: the one on 2026-11-11. */
const notStored = added.instagramnotstored[1];

/**
 * The sample answers for the Instagram routes, keyed "METHOD /api/path": saving photos' days and
 * Grid Anchors, and saving or removing a Not Stored post.
 */
export function instagramFixtures() {
  return {
    "PUT /api/instagram/photos": ({ body }) => {
      const photos = body?.photos ?? [];
      return {
        ...pendingSave(),
        changes: photos.map((photo) => ({
          path: `${FOLDER}/instagram/${photo.id}.json`,
          before: null,
          after: photo,
        })),
        saved: photos.length,
      };
    },
    "PUT /api/instagram/not-stored/2026-11-11": ({ body }) => ({
      ...pendingSave(),
      path: notStored.path,
      data: { ...body, id: "2026-11-11", day: "2026-11-11" },
      before: notStored.data,
      changed: true,
    }),
    "DELETE /api/instagram/not-stored/2026-11-11": () => ({
      ...pendingSave(),
      path: notStored.path,
      data: null,
      before: notStored.data,
      changed: true,
    }),
  };
}
