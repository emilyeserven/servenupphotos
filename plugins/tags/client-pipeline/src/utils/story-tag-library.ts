import type { ChangeToggle } from "#components/PruneChangeList";
import type { PruneTagsPreview } from "#queries/prune-tags";
import type { TagLibraryPreview } from "#queries/tag-library";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

// Sample LLM answers for the pipeline's Storybook stories (docs/storybook.md) of the Prune Tags
// and Tag Library reviews.

const photo = storyFile(0);
const other = storyFile(1);

/** A Prune Tags answer that merges, removes and moves one tag each. */
export const storyPrunePreview: PruneTagsPreview = {
  tags: 120,
  merge: [
    {
      tag: "night-sky",
      into: "night",
      reason: "Both are photos at night.",
      photos: 6,
      children: [],
    },
  ],
  remove: [{ tag: "misc", reason: "It says nothing about the photos.", photos: 2, children: [] }],
  reparent: [
    { tag: "lanterns", from: "", parent: "night", reason: "Lanterns are mostly lit at night." },
  ],
  notes: [
    { photo: photo.photoName, path: photo.path, note: "This one could be a street photo too." },
  ],
  skipped: [{ change: "merge walls into city-walls", reason: "city-walls isn't a tag." }],
};

/** A Tag Library answer with one change of each kind. */
export const storyLibraryPreview: TagLibraryPreview = {
  ...storyPrunePreview,
  tags: 120,
  photos: 412,
  newTags: [
    {
      tag: "reflections",
      description: "Photos of things mirrored in water or glass.",
      parent: "",
      reason: "Many photos show reflections.",
    },
  ],
  rename: [{ tag: "tall-grass", to: "grasses", reason: "Not all of it is tall.", photos: 5 }],
  describe: [{ tag: "alley", from: "", description: "Narrow lanes between buildings." }],
  edits: [
    {
      photo: other.photoName,
      path: other.path,
      add: ["reflections"],
      remove: [],
      reason: "The street is wet.",
      tags: ["night"],
    },
  ],
  notes: [],
  fewPhotos: [{ tag: "volleyball", photos: 1, parent: "", photoNames: [photo.photoName] }],
  minPhotos: 3,
};

/** Every change ticked, as the review starts. */
export const storyToggle: ChangeToggle = {
  unticked: new Set(),
  disabled: false,
  onToggle: () => {},
};
