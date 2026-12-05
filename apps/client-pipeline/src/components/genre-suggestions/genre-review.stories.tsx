import type { Meta, StoryObj } from "@storybook/react-vite";
import { GenreReview } from "#components/genre-suggestions/genre-review";
import { storyBulkTagPhoto } from "#utils/story-data";
import { storyGenrePreview } from "#utils/story-genres";

const meta = {
  component: GenreReview,
  args: {
    preview: storyGenrePreview,
    pick: {
      branch: "photo-data",
      pullRequest: null,
      photoFiles: 412,
      withoutGenres: 3,
      matching: 3,
      photos: [storyBulkTagPhoto(0), storyBulkTagPhoto(1), storyBulkTagPhoto(2)],
    },
    reassign: false,
  },
} satisfies Meta<typeof GenreReview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's genres for two photos, to check before saving. */
export const Default: Story = {};
