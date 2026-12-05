import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BulkGroupsCard } from "#components/gallery/bulk-groups-card";
import { storyGalleryFiles } from "#utils/story-gallery";

const meta = {
  component: BulkGroupsCard,
  args: {
    files: storyGalleryFiles,
    shown: storyGalleryFiles,
    selection: new Set(storyGalleryFiles.slice(0, 3).map((file) => file.path)),
    onSelectionChange: fn(),
  },
} satisfies Meta<typeof BulkGroupsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Adding three chosen photos to albums and tags. */
export const Default: Story = {};
