import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CropSummary } from "#components/thumbnail-crop/crop-summary";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: CropSummary,
  args: {
    src: storyPhoto.image.src,
    placed: { photo: { width: 1600, height: 1067 }, crop: { x: 267, y: 0, size: 1067 } },
    overlays: [],
    locked: false,
    onCropChange: fn(),
  },
} satisfies Meta<typeof CropSummary>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The chosen crop. */
export const Default: Story = {};

/** Before the photo's size is known. */
export const Unplaced: Story = { args: { placed: null } };
