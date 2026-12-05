import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ColorWheel } from "#components/color-wheel";
import { DEFAULT_COLOR_DISPLAY } from "#utils/color-display";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const wheelPhotos = storyPhotos.map((photo) => ({
  ...photo,
  vividness: photo.vividness ?? 0,
  peakVividness: photo.peakVividness ?? 0,
}));

const meta = {
  component: ColorWheel<(typeof wheelPhotos)[number]>,
  args: { photos: wheelPhotos, measure: "average", display: DEFAULT_COLOR_DISPLAY, onOpen: fn() },
} satisfies Meta<typeof ColorWheel<(typeof wheelPhotos)[number]>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every photo pinned at its color and vividness. */
export const Default: Story = {};
