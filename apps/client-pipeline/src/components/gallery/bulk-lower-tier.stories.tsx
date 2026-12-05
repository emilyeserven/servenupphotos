import type { Meta, StoryObj } from "@storybook/react-vite";
import { BulkLowerTier } from "#components/gallery/bulk-lower-tier";
import { storyGalleryFiles } from "#utils/story-gallery";

const meta = {
  component: BulkLowerTier,
  args: {
    files: storyGalleryFiles,
    selection: new Set(storyGalleryFiles.slice(0, 3).map((file) => file.path)),
  },
} satisfies Meta<typeof BulkLowerTier>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Moving three chosen photos to the Lower Tier. */
export const Default: Story = {};
