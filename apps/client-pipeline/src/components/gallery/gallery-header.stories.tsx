import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GalleryHeader } from "#components/gallery/gallery-header";
import { storyGalleryFiles } from "#utils/story-gallery";

const meta = {
  component: GalleryHeader,
  args: {
    files: storyGalleryFiles,
    fetching: false,
    onRefresh: fn(),
    filter: "",
    onFilterChange: fn(),
    selecting: false,
    onSelectingChange: fn(),
  },
  parameters: { route: { path: "/gallery" } },
} satisfies Meta<typeof GalleryHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Gallery's search, toggles and sort. */
export const Default: Story = {};

/** While choosing photos. */
export const Selecting: Story = { args: { selecting: true } };
