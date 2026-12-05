import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ThumbnailCrop } from "#components/thumbnail-crop";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: ThumbnailCrop,
  args: { photo: storyPhoto.image.src, crop: null, onCropChange: fn(), locked: false },
} satisfies Meta<typeof ThumbnailCrop>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing a photo's Square Thumbnail. */
export const Default: Story = {};

/** A crop that can't change. */
export const Locked: Story = {
  args: { locked: true, lockedNote: "The photo is already uploaded." },
};
