import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoTable } from "#components/photo-table";
import { parseTableSearch } from "#utils/table-search";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: PhotoTable,
  args: {
    photos: storyPhotos.slice(0, 30),
    search: parseTableSearch({}),
    size: "small",
    shown: null,
    onShow: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof PhotoTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Table view's rows. */
export const Default: Story = {};

/** Bigger thumbnails. */
export const Large: Story = { args: { size: "large" } };
