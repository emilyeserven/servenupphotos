// Sample answers for the routes in routes_places.go and the Places plugin's (plugins/places/be-pipeline/tools.go).
import { bulkTagPick, photosByName } from "./data-helpers.mjs";
import {
  FOLDER,
  PULL_REQUEST,
  REPO,
  added,
  headLocalizations,
  headPhotos,
  headPlaces,
  pendingSave,
} from "./shared.mjs";

/** The sample answers for the places routes, keyed "METHOD /api/path". */
export function placesFixtures() {
  return {
    "POST /api/places/location-names/preview": {
      repo: REPO,
      folder: `${FOLDER}/photos`,
      branch: PULL_REQUEST.branch,
      pullRequest: { number: PULL_REQUEST.number, url: PULL_REQUEST.url },
      photoFiles: headPhotos.length,
      placeFiles: headPlaces.length,
      otherNames: 1,
      unreadable: [],
      files: headPhotos
        .filter(({ data }) => data.country === "United States")
        .map(({ path }) => ({
          path,
          fileUrl: "",
          kind: "photo",
          changes: [{ field: "country", from: "United States", to: "United States of America" }],
        })),
    },
    "POST /api/places/location-names": () => ({ ...pendingSave(), files: 9, fields: 9 }),
    "POST /api/places/bulk-places/pick": ({ body }) => {
      const { untagged, ...pick } = bulkTagPick(body?.count);
      return { ...pick, unplaced: untagged, noPlaceFound: body?.noPlaceFound?.length ?? 0 };
    },
    "POST /api/places/photos-by-name": ({ body }) => photosByName(body?.names ?? []),
    "POST /api/places/bulk-places": () => ({ ...pendingSave(), newPlaces: 1, photos: 4 }),
    "PUT /api/localizations/country-united-states-of-america": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/localizations/country-united-states-of-america.json`,
      data: body,
      before: null,
      changed: true,
    }),
    "PUT /api/places/gyeongbokgung-palace": ({ body }) => ({
      ...pendingSave(),
      path: `${FOLDER}/places/gyeongbokgung-palace.json`,
      data: body,
      before: added.places[0].data,
      changed: true,
    }),
    "PUT /api/places/washington-square-park/area": () => ({
      ...pendingSave(),
      path: `${FOLDER}/places/washington-square-park.geo.json`,
      changed: true,
    }),
    "DELETE /api/places/washington-square-park/area": () => ({
      ...pendingSave(),
      path: `${FOLDER}/places/washington-square-park.geo.json`,
      changed: true,
    }),
    // Places with no area, which the Trip Lines map circles instead.
    "GET /api/places/waveny-park/area": null,
    "GET /api/places/bristow-bird-sanctuary/area": null,
    "GET /api/places/new-canaan-nature-center/area": null,
    "GET /api/places/namba/area": null,
    "GET /api/places/dotonbori/area": null,
    "GET /api/places/engyoji-temple/area": null,
    "GET /api/places/sannomiya/area": null,
    "GET /api/places/washington-square-park/area": {
      osm: "R1",
      shape: [
        [
          [
            [-73.9995, 40.7303],
            [-73.9964, 40.7295],
            [-73.9953, 40.7315],
            [-73.9985, 40.7322],
            [-73.9995, 40.7303],
          ],
        ],
      ],
    },
    "GET /api/places": {
      repo: REPO,
      folder: FOLDER,
      branch: PULL_REQUEST.branch,
      pullRequest: PULL_REQUEST,
      places: headPlaces,
      localizations: headLocalizations,
    },
  };
}
