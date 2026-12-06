import type { GenreSuggestionsPreview } from "#queries/genre-suggestions";
import type { GenreChoices } from "#routes/genres/suggestions/-utils/genre-suggestions";
import { storyBulkTagPhoto } from "@servenup/client-pipeline/src/utils/story-data";

// A sample Genre Suggestions answer for the pipeline's Storybook stories (docs/storybook.md).

const [first, second] = [storyBulkTagPhoto(0), storyBulkTagPhoto(1)];

/** The LLM's genres for two photos, one of them a new genre. */
export const storyGenrePreview: GenreSuggestionsPreview = {
  photos: [
    { path: first.path, name: first.name, add: ["street"], already: [], skipped: [] },
    { path: second.path, name: second.name, add: ["night-street"], already: [], skipped: [] },
  ],
  newGenres: [
    {
      id: "night-street",
      name: "Night street",
      description: "Streets after dark.",
      parent: "street",
    },
  ],
  unknown: [],
  others: [storyBulkTagPhoto(2)],
};

/** Every suggestion kept, as the review starts. */
export const storyGenreChoices: GenreChoices = {
  dropped: new Set(),
  chosen: new Map(),
  parents: new Map(),
};
