import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GalleryLightbox } from "#components/gallery/gallery-lightbox";
import { storyGalleryFiles } from "#utils/story-gallery";

const meta = {
  component: GalleryLightbox,
  args: { files: storyGalleryFiles, openPath: storyGalleryFiles[0]!.path, onOpenPath: fn() },
} satisfies Meta<typeof GalleryLightbox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo opened large. */
export const Default: Story = {};
