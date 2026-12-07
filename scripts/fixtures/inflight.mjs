// Sample answers for the routes in routes_inflight.go.
import { sampleOriginal } from "./raw-vs-edited.mjs";
import {
  BASE_BRANCH,
  CDN,
  FOLDER,
  PULL_REQUEST,
  REPO,
  added,
  basePhotos,
  fileUrl,
  imagesOf,
} from "./shared.mjs";

/** Each photo's original in R2, keyed by its JSON file's path. */
function imagesByPath(files) {
  const byPath = {};
  for (const { path: filePath, data } of files) {
    if (data.images?.key) {
      byPath[filePath] = { key: data.images.key, url: `${CDN}/${data.images.key}` };
    }
  }
  return { checked: true, byPath };
}

function photoFile({ path: filePath, data }, status, branch) {
  const images = imagesOf(data);
  return {
    path: filePath,
    status,
    fileUrl: fileUrl(filePath, branch),
    data,
    photoName: data.file,
    imageUrl: images.full,
    imageKey: images.key,
  };
}

const groupFile = ({ path: filePath, data }) => ({
  path: filePath,
  status: "added",
  fileUrl: fileUrl(filePath, PULL_REQUEST.branch),
  data,
});

/** Where a photo editor save puts the file: moved to `name` in its folder when that's given. */
function savedPath({ path, name }) {
  return name ? path.replace(/[^/]+$/, `${name}.json`) : path;
}

/** The sample answers for the inflight routes, keyed "METHOD /api/path". */
export function inflightFixtures() {
  return {
    "GET /api/photos/in-flight": {
      repo: REPO,
      folder: `${FOLDER}/photos`,
      pullRequest: PULL_REQUEST,
      files: [photoFile(added.photo, "added", PULL_REQUEST.branch)],
      albums: { folder: `${FOLDER}/albums`, files: [groupFile(added.album)] },
      albumlayouts: { folder: `${FOLDER}/album-layouts`, files: [] },
      tags: { folder: `${FOLDER}/tags`, files: [groupFile(added.tag)] },
      genres: { folder: `${FOLDER}/genres`, files: added.genres.map(groupFile) },
      places: { folder: `${FOLDER}/places`, files: added.places.map(groupFile) },
      localizations: {
        folder: `${FOLDER}/localizations`,
        files: added.localizations.map(groupFile),
      },
      metainfo: { folder: `${FOLDER}/metadata-groups`, files: added.metainfo.map(groupFile) },
      cameras: { folder: `${FOLDER}/camera-overrides`, files: added.cameras.map(groupFile) },
      lensoverrides: {
        folder: `${FOLDER}/camera-overrides-lenses`,
        files: added.lensoverrides.map(groupFile),
      },
      lenses: { folder: `${FOLDER}/lenses`, files: added.lenses.map(groupFile) },
      captions: { folder: `${FOLDER}/captions`, files: added.captions.map(groupFile) },
      trips: { folder: `${FOLDER}/trips`, files: added.trips.map(groupFile) },
      likes: { folder: `${FOLDER}/likes`, files: added.likes.map(groupFile) },
      triplines: { folder: `${FOLDER}/trips-lines`, files: added.triplines.map(groupFile) },
      graph: { folder: `${FOLDER}/graph`, files: added.graph.map(groupFile) },
      gearphotos: { folder: `${FOLDER}/gear-photos`, files: added.gearphotos.map(groupFile) },
      instagram: { folder: `${FOLDER}/instagram`, files: [] },
      instagramnotstored: {
        folder: `${FOLDER}/instagram-notstored`,
        files: added.instagramnotstored.map(groupFile),
      },
      photobooks: { folder: `${FOLDER}/books`, files: added.photobooks.map(groupFile) },
      booklayouts: { folder: `${FOLDER}/books-layouts`, files: added.booklayouts.map(groupFile) },
      bio: { folder: `${FOLDER}/bio`, files: added.bio.map(groupFile) },
      compare: { folder: `${FOLDER}/compare`, files: [] },
      photosets: { folder: `${FOLDER}/photo-sets`, files: added.photosets.map(groupFile) },
      lensesphotos: { folder: `${FOLDER}/lenses-photos`, files: [] },
      placesphotos: { folder: `${FOLDER}/places-photos`, files: [] },
      rawvsedited: { folder: `${FOLDER}/raw-vs-edited`, files: [groupFile(sampleOriginal)] },
      relatedphotos: { folder: `${FOLDER}/related-photos`, files: [] },
      sitespotlight: { folder: `${FOLDER}/site-spotlight`, files: [] },
      smartalbums: { folder: `${FOLDER}/smart-albums`, files: [] },
      plugins: { folder: `${FOLDER}/plugins`, files: [] },
      gridviews: { folder: `${FOLDER}/grid-views`, files: [] },
      appearance: { folder: `${FOLDER}/appearance`, files: [] },
      images: imagesByPath([added.photo]),
    },
    "GET /api/photos/published": {
      repo: REPO,
      folder: `${FOLDER}/photos`,
      branch: BASE_BRANCH,
      pullRequest: PULL_REQUEST,
      files: basePhotos.map((file) => photoFile(file, "published")),
      images: imagesByPath(basePhotos),
    },
    "DELETE /api/photos/in-flight": () => ({
      path: added.photo.path,
      before: added.photo.data,
      image: { key: "originals/DSCF3104.jpg", deleted: true, versions: [] },
    }),
    "DELETE /api/photos/saved": ({ url }) => {
      const path = new URL(url).searchParams.get("path") ?? added.photo.path;
      const key = "photos/7f3a-dscf3104.jpg";
      return {
        branch: PULL_REQUEST.branch,
        pullRequestUrl: PULL_REQUEST.url,
        pullRequestNumber: PULL_REQUEST.number,
        changes: [
          { path, before: added.photo.data, after: null },
          { path: "apps/portfolio/src/data/albums/korea.json", before: {}, after: {} },
          { path: "apps/portfolio/src/data/trips-lines/2025-01-19.json", before: {}, after: {} },
        ],
        path,
        before: added.photo.data,
        photoName: "DSCF3104.jpg",
        image: {
          key,
          deleted: true,
          versions: ["xlarge", "large", "small"].map((v) => ({
            key: key.replace(".jpg", `-${v}.webp`),
            deleted: true,
          })),
        },
      };
    },
    "PUT /api/photos/in-flight": ({ body = {} }) => ({
      path: savedPath(body),
      changed: true,
      pullRequestUrl: PULL_REQUEST.url,
      before: null,
      data: body.data ?? {},
    }),
  };
}
