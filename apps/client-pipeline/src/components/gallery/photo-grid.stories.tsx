import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoGrid } from "#components/gallery/photo-grid";
import { storyGalleryFiles } from "#utils/story-gallery";

const meta = {
  component: PhotoGrid,
  args: {
    branch: "main",
    total: storyGalleryFiles.length,
    images: { checked: true, byPath: {} },
    shown: storyGalleryFiles,
    selection: null,
    onToggle: fn(),
    onOpen: fn(),
  },
  parameters: { route: { path: "/gallery" } },
} satisfies Meta<typeof PhotoGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Twelve photos. */
export const Default: Story = {};

/** While choosing photos, with two chosen. */
export const Selecting: Story = {
  args: { selection: new Set(storyGalleryFiles.slice(0, 2).map((file) => file.path)) },
};
