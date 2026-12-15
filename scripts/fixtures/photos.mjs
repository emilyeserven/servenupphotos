// Sample answers for the routes in routes_photos.go.
import { sampleOriginal } from "./raw-vs-edited.mjs";
import {
  BASE_BRANCH,
  CDN,
  FOLDER,
  PULL_REQUEST,
  REPO,
  VERSIONS,
  added,
  baseAlbums,
  baseGenres,
  baseLocalizations,
  basePhotoLenses,
  basePhotoSpotlights,
  basePhotoPlaces,
  basePhotos,
  basePlaces,
  baseTags,
  fileUrl,
  headLocalizations,
  headPhotos,
  headPlaces,
  headTags,
  readFolder,
  savedPhoto,
  withAdded,
} from "./shared.mjs";

const baseMetaInfo = readFolder("metadata-groups", "METADATAGROUPS");

const baseCameras = readFolder("camera-overrides", "CAMERAOVERRIDES");

const baseLensOverrides = readFolder("camera-overrides-lenses", "CAMERAOVERRIDESLENSES");

const baseLenses = readFolder("lenses", "LENSES");

const baseCaptions = readFolder("captions", "CAPTIONS");

const baseTrips = readFolder("trips", "TRIPS");

const baseLikes = readFolder("likes", "LIKES");

const baseTripLines = readFolder("trips-lines", "TRIPSLINES");

const baseGraphs = readFolder("graph", "GRAPH");

const baseGear = readFolder("gear-photos", "GEARPHOTOS");

const baseInstagram = readFolder("instagram", "INSTAGRAM");

const baseInstagramNotStored = readFolder("instagram-notstored", "INSTAGRAMNOTSTORED");

const basePhotoBooks = readFolder("books", "BOOKS");

const baseBio = readFolder("bio", "BIO");

const baseCompare = readFolder("compare", "COMPARE");

const basePhotoSets = readFolder("photo-sets", "PHOTOSETS");

const baseRelatedPhotos = readFolder("related-photos", "RELATEDPHOTOS");

const baseSmartAlbums = readFolder("smart-albums", "SMARTALBUMS");

const baseAlbumLayouts = readFolder("album-layouts", "ALBUMLAYOUTS");

// No committed photo has an unedited original yet; the open pull request adds one.
const headOriginals = [sampleOriginal];

const headAlbums = [...baseAlbums, added.album];

const headGenres = [...baseGenres, ...added.genres];

const headMetaInfo = withAdded(baseMetaInfo, added.metainfo);

const headCameras = withAdded(baseCameras, added.cameras);

const headLensOverrides = withAdded(baseLensOverrides, added.lensoverrides);

const headLenses = withAdded(baseLenses, added.lenses);

const headCaptions = withAdded(baseCaptions, added.captions);

const headTrips = withAdded(baseTrips, added.trips);

const headLikes = withAdded(baseLikes, added.likes);

const headTripLines = withAdded(baseTripLines, added.triplines);

const headGraphs = withAdded(baseGraphs, added.graph);

const headGear = withAdded(baseGear, added.gearphotos);

const headInstagramNotStored = withAdded(baseInstagramNotStored, added.instagramnotstored);

const headPhotoBooks = withAdded(basePhotoBooks, added.photobooks);

const headBio = withAdded(baseBio, added.bio);

const headPhotoSets = withAdded(basePhotoSets, added.photosets);

function combinedFile(kind, all, files, branch) {
  const filePath = `${FOLDER}/${kind}/${all}`;
  return {
    path: filePath,
    found: true,
    fileUrl: fileUrl(filePath, branch),
    count: files.length,
    data: files.map((file) => file.data),
  };
}

function combinedFiles(
  [
    photos,
    albums,
    albumlayouts,
    tags,
    genres,
    places,
    localizations,
    metainfo,
    cameras,
    lensoverrides,
    lenses,
    lensesphotos,
    captions,
    trips,
    likes,
    triplines,
    graphs,
    gear,
    instagram,
    instagramnotstored,
    photobooks,
    booklayouts,
    bio,
    compare,
    photosets,
    placesphotos,
    rawvsedited,
    relatedphotos,
    sitespotlight,
    smartalbums,
  ],
  branch,
) {
  return {
    photos: combinedFile("photos", "ALLPHOTOS.json", photos, branch),
    albums: combinedFile("albums", "ALLALBUMS.json", albums, branch),
    albumlayouts: combinedFile("album-layouts", "ALBUMLAYOUTS.json", albumlayouts, branch),
    tags: combinedFile("tags", "ALLTAGS.json", tags, branch),
    genres: combinedFile("genres", "ALLGENRES.json", genres, branch),
    places: combinedFile("places", "PLACES.json", places, branch),
    localizations: combinedFile("localizations", "LOCALIZATIONS.json", localizations, branch),
    metainfo: combinedFile("metadata-groups", "METADATAGROUPS.json", metainfo, branch),
    cameras: combinedFile("camera-overrides", "CAMERAOVERRIDES.json", cameras, branch),
    lensoverrides: combinedFile(
      "camera-overrides-lenses",
      "CAMERAOVERRIDESLENSES.json",
      lensoverrides,
      branch,
    ),
    lenses: combinedFile("lenses", "LENSES.json", lenses, branch),
    lensesphotos: combinedFile("lenses-photos", "LENSESPHOTOS.json", lensesphotos, branch),
    captions: combinedFile("captions", "CAPTIONS.json", captions, branch),
    trips: combinedFile("trips", "TRIPS.json", trips, branch),
    likes: combinedFile("likes", "LIKES.json", likes, branch),
    triplines: combinedFile("trips-lines", "TRIPSLINES.json", triplines, branch),
    graph: combinedFile("graph", "GRAPH.json", graphs, branch),
    gearphotos: combinedFile("gear-photos", "GEARPHOTOS.json", gear, branch),
    instagram: combinedFile("instagram", "INSTAGRAM.json", instagram, branch),
    instagramnotstored: combinedFile(
      "instagram-notstored",
      "INSTAGRAMNOTSTORED.json",
      instagramnotstored,
      branch,
    ),
    photobooks: combinedFile("books", "BOOKS.json", photobooks, branch),
    booklayouts: combinedFile("books-layouts", "BOOKSLAYOUTS.json", booklayouts, branch),
    bio: combinedFile("bio", "ALLBIO.json", bio, branch),
    compare: combinedFile("compare", "COMPARE.json", compare, branch),
    photosets: combinedFile("photo-sets", "PHOTOSETS.json", photosets, branch),
    placesphotos: combinedFile("places-photos", "PLACESPHOTOS.json", placesphotos, branch),
    rawvsedited: combinedFile("raw-vs-edited", "RAWVSEDITED.json", rawvsedited, branch),
    relatedphotos: combinedFile("related-photos", "RELATEDPHOTOS.json", relatedphotos, branch),
    sitespotlight: combinedFile("site-spotlight", "SITESPOTLIGHT.json", sitespotlight, branch),
    smartalbums: combinedFile("smart-albums", "SMARTALBUMS.json", smartalbums, branch),
    // No plugin has been switched off, so the switches' combined list is empty.
    plugins: combinedFile("plugins", "PLUGINS.json", [], branch),
    // Every Grid view is on, so their switches' combined list is empty.
    gridviews: combinedFile("grid-views", "GRIDVIEWS.json", [], branch),
    // No look is saved, so the portfolio has its own theme and the list is empty.
    appearance: combinedFile("appearance", "APPEARANCE.json", [], branch),
  };
}

/** What uploading a JPEG to R2 answers: the photo at key, with every version next to it. */
function uploadAnswer(key) {
  const stem = key.replace(/\.jpe?g$/, "");
  const versions = Object.fromEntries(
    VERSIONS.map((name) => {
      const k = `${stem}-${name}.webp`;
      return [name, { key: k, url: `${CDN}/${k}` }];
    }),
  );
  return { key, url: `${CDN}/${key}`, versions };
}

/** The sample answers for the photos routes, keyed "METHOD /api/path". */
export function photosFixtures() {
  return {
    "GET /api/photos/combined": {
      repo: REPO,
      folder: FOLDER,
      base: {
        ...combinedFiles([
          basePhotos,
          baseAlbums,
          baseAlbumLayouts,
          baseTags,
          baseGenres,
          basePlaces,
          baseLocalizations,
          baseMetaInfo,
          baseCameras,
          baseLensOverrides,
          baseLenses,
          basePhotoLenses,
          baseCaptions,
          baseTrips,
          baseLikes,
          baseTripLines,
          baseGraphs,
          baseGear,
          baseInstagram,
          baseInstagramNotStored,
          basePhotoBooks,
          [],
          baseBio,
          baseCompare,
          basePhotoSets,
          basePhotoPlaces,
          [],
          baseRelatedPhotos,
          basePhotoSpotlights,
          baseSmartAlbums,
        ]),
        branch: BASE_BRANCH,
      },
      head: {
        ...combinedFiles(
          [
            headPhotos,
            headAlbums,
            baseAlbumLayouts,
            headTags,
            headGenres,
            headPlaces,
            headLocalizations,
            headMetaInfo,
            headCameras,
            headLensOverrides,
            headLenses,
            basePhotoLenses,
            headCaptions,
            headTrips,
            headLikes,
            headTripLines,
            headGraphs,
            headGear,
            baseInstagram,
            headInstagramNotStored,
            headPhotoBooks,
            added.booklayouts,
            headBio,
            baseCompare,
            headPhotoSets,
            basePhotoPlaces,
            headOriginals,
            baseRelatedPhotos,
            basePhotoSpotlights,
            basePhotoSpotlights,
            baseSmartAlbums,
          ],
          PULL_REQUEST.branch,
        ),
        pullRequest: PULL_REQUEST,
      },
    },
    "GET /api/photos/combined/status": { state: "synced", headSha: PULL_REQUEST.headSha },
    "POST /api/upload": uploadAnswer("photos/0a1b2c3d4e5f-dscf3104.jpg"),
    "POST /api/photos/all-photos/check": {
      sources: [
        { label: `Pull request #${PULL_REQUEST.number}`, fileUrl: PULL_REQUEST.url, found: true },
      ],
      matches: [],
    },
    // Saves answer as the backend does: their changes wait for Commit, for the open pull request.
    "POST /api/photos/github": ({ body }) => savedPhoto(`${FOLDER}/photos/${body?.name}.json`),
    "DELETE /api/photos/pending": { discarded: 1 },
    "GET /api/photos/pending": {
      version: 1,
      repo: REPO,
      exported: "2026-10-30T06:44:08Z",
      files: [],
    },
    "POST /api/photos/pending": ({ body }) => ({
      restored: body?.files?.length ?? 0,
      unchanged: 0,
    }),
    "POST /api/photos/combined": () => ({
      changed: true,
      commitSha: "c0mb1ned",
      commitUrl: `https://github.com/${REPO}/commit/c0mb1ned`,
      files: [`${FOLDER}/photos/ALLPHOTOS.json`],
      edited: 0,
      counts: { photos: basePhotos.length + 1, albums: 1, tags: 1 },
      newPullRequest: false,
      pullRequestUrl: PULL_REQUEST.url,
      skipped: [],
    }),
  };
}
