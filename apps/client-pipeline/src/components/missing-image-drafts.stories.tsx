import type { Meta, StoryObj } from "@storybook/react-vite";
import { MissingImageDrafts } from "#components/missing-image-drafts";
import { storyFile } from "#utils/story-data";

const meta = {
  component: MissingImageDrafts,
  args: {
    files: [
      { ...storyFile(0), status: "published" },
      { ...storyFile(1), status: "published" },
    ],
    images: { checked: true, byPath: {} },
  },
} satisfies Meta<typeof MissingImageDrafts>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Drafts whose images aren't in R2. */
export const Default: Story = {};
