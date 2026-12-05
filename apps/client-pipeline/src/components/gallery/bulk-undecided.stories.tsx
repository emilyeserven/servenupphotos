import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkUndecided } from "#components/gallery/bulk-undecided";
import { storyGalleryFiles } from "#utils/story-gallery";

const meta = {
  component: BulkUndecided,
  args: {
    files: storyGalleryFiles,
    selection: new Set(storyGalleryFiles.slice(0, 3).map((file) => file.path)),
  },
} satisfies Meta<typeof BulkUndecided>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Moving three chosen photos to Undecided. */
export const Default: Story = {};
