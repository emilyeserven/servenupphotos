import type { Meta, StoryObj } from "@storybook/react-vite";
import { GenreReview } from "#routes/genres/suggestions/-components/GenreReview";
import { storyGenrePreview } from "#routes/genres/suggestions/-utils/story-genres";
import { storyBulkTagPhoto } from "@servenup/client-pipeline/src/utils/story-data";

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
