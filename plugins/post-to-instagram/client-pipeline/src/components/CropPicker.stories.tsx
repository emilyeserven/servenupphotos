import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CropPicker } from "#components/CropPicker";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: CropPicker,
  args: {
    src: storyPhoto.image.src,
    width: storyPhoto.image.width,
    height: storyPhoto.image.height,
    crop: { ratio: "fit", position: 0.5 },
    onChange: fn(),
  },
} satisfies Meta<typeof CropPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The whole photo, fitted inside Instagram's frame. */
export const Fit: Story = {};

/** Cropped to a square, from the middle. */
export const Square: Story = { args: { crop: { ratio: "1:1", position: 0.5 } } };
