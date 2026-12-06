import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkTagReview } from "#routes/tags/tools/-components/BulkTagReview";
import { storyBulkTagPhoto } from "@servenup/client-pipeline/src/utils/story-data";

const [first, second, third] = [storyBulkTagPhoto(0), storyBulkTagPhoto(1), storyBulkTagPhoto(2)];

const meta = {
  component: BulkTagReview,
  args: {
    preview: {
      photos: [
        {
          path: first.path,
          name: first.name,
          add: ["night", "reflections"],
          already: [],
          skipped: [],
        },
        { path: second.path, name: second.name, add: ["alley"], already: ["night"], skipped: [] },
      ],
      newTags: [
        {
          id: "reflections",
          description: "Things mirrored in water or glass.",
          parent: "",
          parentOnly: false,
        },
      ],
      unknown: [],
      others: [third],
    },
    pick: {
      branch: "photo-data",
      pullRequest: null,
      photoFiles: 412,
      untagged: 3,
      photos: [first, second, third],
    },
  },
} satisfies Meta<typeof BulkTagReview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's tags for two photos, one of them a new tag. */
export const Default: Story = {};
