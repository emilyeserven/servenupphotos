// Sample answers for the pipeline's /api routes, so `pnpm shot pipeline …` can show every page
// without the Go backend, R2 or GitHub. They're built from the committed portfolio data in
// apps/portfolio/src/data, so they keep up with the photo JSON's fields on their own, plus one
// "Add photo data" pull request that adds a photo, an album and a tag.
//
// Each key is "METHOD /api/path" (no query string). A value is the JSON body to answer with, or a
// function of the request ({ url, body }) that returns { status, body } or a body.
// To change an answer for one screenshot, pass `--fixtures my-fixtures.mjs`, a module whose
// default export takes these fixtures and returns the ones to use.
//
// The answers live in scripts/fixtures: one file per backend area (routes_<area>.go), plus
// shared.mjs for the portfolio data and pull request they are built from. This file merges them.
import { albumLayoutsFixtures } from "./fixtures/album-layouts.mjs";
import { albumsFixtures } from "./fixtures/albums.mjs";
import { appearanceFixtures } from "./fixtures/appearance.mjs";
import { bioFixtures } from "./fixtures/bio.mjs";
import { booksFixtures } from "./fixtures/books.mjs";
import { bucketFixtures } from "./fixtures/bucket.mjs";
import { cameraOverridesFixtures } from "./fixtures/camera-overrides.mjs";
import { captionsFixtures } from "./fixtures/captions.mjs";
import { changelogFixtures } from "./fixtures/changelog.mjs";
import { compareFixtures } from "./fixtures/compare.mjs";
import { dataFixtures } from "./fixtures/data.mjs";
import { facePixelationFixtures } from "./fixtures/face-pixelation.mjs";
import { gearPhotosFixtures } from "./fixtures/gear-photos.mjs";
import { graphFixtures } from "./fixtures/graph.mjs";
import { gridFixtures } from "./fixtures/grid.mjs";
import { hermesFixtures } from "./fixtures/hermes.mjs";
import { inflightFixtures } from "./fixtures/inflight.mjs";
import { instagramFixtures } from "./fixtures/instagram.mjs";
import { lensesFixtures } from "./fixtures/lenses.mjs";
import { likesFixtures } from "./fixtures/likes.mjs";
import { metadataGroupsFixtures } from "./fixtures/metadata-groups.mjs";
import { organizeFixtures } from "./fixtures/organize.mjs";
import { photoSetsFixtures } from "./fixtures/photo-sets.mjs";
import { photosFixtures } from "./fixtures/photos.mjs";
import { placesFixtures } from "./fixtures/places.mjs";
import { pluginsFixtures } from "./fixtures/plugins.mjs";
import { postToInstagramFixtures } from "./fixtures/post-to-instagram.mjs";
import { printingFixtures } from "./fixtures/printing.mjs";
import { publishFixtures } from "./fixtures/publish.mjs";
import { rawVsEditedFixtures } from "./fixtures/raw-vs-edited.mjs";
import { relatedPhotosFixtures } from "./fixtures/related-photos.mjs";
import { routerFixtures } from "./fixtures/router.mjs";
import { settingsFixtures } from "./fixtures/settings.mjs";
import { headPhotos, imagesOf } from "./fixtures/shared.mjs";
import { siteSpotlightFixtures } from "./fixtures/site-spotlight.mjs";
import { smartAlbumsFixtures } from "./fixtures/smart-albums.mjs";
import { triplinesFixtures } from "./fixtures/triplines.mjs";
import { tripsFixtures } from "./fixtures/trips.mjs";

/** Merges each area's answers into one object, and throws if two areas answer the same route. */
function merge(areas) {
  const merged = {};
  for (const area of areas) {
    for (const [key, answer] of Object.entries(area)) {
      if (key in merged) throw new Error(`Two fixture files answer ${key}.`);
      merged[key] = answer;
    }
  }
  return merged;
}

/** The default answers: everything set up, and one photo data pull request open. */
export function defaultFixtures() {
  return merge([
    albumLayoutsFixtures(),
    albumsFixtures(),
    appearanceFixtures(),
    bioFixtures(),
    booksFixtures(),
    bucketFixtures(),
    cameraOverridesFixtures(),
    captionsFixtures(),
    changelogFixtures(),
    compareFixtures(),
    dataFixtures(),
    facePixelationFixtures(),
    gearPhotosFixtures(),
    graphFixtures(),
    gridFixtures(),
    hermesFixtures(),
    inflightFixtures(),
    instagramFixtures(),
    lensesFixtures(),
    likesFixtures(),
    metadataGroupsFixtures(),
    organizeFixtures(),
    photoSetsFixtures(),
    photosFixtures(),
    placesFixtures(),
    pluginsFixtures(),
    postToInstagramFixtures(),
    printingFixtures(),
    publishFixtures(),
    rawVsEditedFixtures(),
    relatedPhotosFixtures(),
    routerFixtures(),
    settingsFixtures(),
    siteSpotlightFixtures(),
    smartAlbumsFixtures(),
    triplinesFixtures(),
    tripsFixtures(),
  ]);
}

/** Each R2 object's photo, by its key without the extension or version, for placeholder images. */
export function photoSizes() {
  return new Map(
    headPhotos
      .filter(({ data }) => imagesOf(data).key)
      .map(({ data }) => [
        data.images.key.replace(/^photos\/|\.jpe?g$/g, ""),
        { width: data.width, height: data.height },
      ]),
  );
}
