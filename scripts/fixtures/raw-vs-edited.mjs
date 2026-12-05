// Sample answers for the Raw vs Edited plugin's routes (plugins/raw-vs-edited/be-pipeline/routes.go),
// and the one unedited original the open pull request adds.
import { CDN, FOLDER, pendingSave } from "./shared.mjs";

const STEM = "photos/7c3e1a9f04b2-20161216-092741-original";

/**
 * The unedited original of photo 281, the Amsterdam canal the screenshots choose, as its file
 * raw-vs-edited/281.json in the open pull request: cropped to the part the edit shows and shown on
 * the portfolio.
 */
export const sampleOriginal = {
  path: `${FOLDER}/raw-vs-edited/281.json`,
  data: {
    id: 281,
    file: "20161216_092741.jpg",
    width: 4032,
    height: 3024,
    images: {
      full: `${CDN}/${STEM}.jpg`,
      key: `${STEM}.jpg`,
      ...Object.fromEntries(
        ["xlarge", "large", "medium", "small", "xsmall", "preview"].map((name) => [
          name,
          `${CDN}/${STEM}-${name}.webp`,
        ]),
      ),
    },
    showOnPortfolio: true,
    crop: { x: 72, y: 380, width: 3887, height: 2186 },
  },
};

/** What saving or removing photo 281's original answers. */
const savedOriginal = (data) => ({
  ...pendingSave(),
  path: sampleOriginal.path,
  data,
  before: sampleOriginal.data,
  changed: true,
});

/** The sample answers for the raw-vs-edited routes, keyed "METHOD /api/path". */
export function rawVsEditedFixtures() {
  return {
    "PUT /api/raw-vs-edited/281": ({ body }) => savedOriginal({ ...body, id: 281 }),
    "DELETE /api/raw-vs-edited/281": () => savedOriginal(null),
  };
}
