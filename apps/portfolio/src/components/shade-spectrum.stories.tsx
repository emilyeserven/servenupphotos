import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ShadeSpectrum } from "#components/shade-spectrum";
import { DEFAULT_COLOR_DISPLAY } from "#utils/color-display";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const spectrumPhotos = storyPhotos.map((photo) => ({
  ...photo,
  vividness: photo.vividness ?? 0,
  peakVividness: photo.peakVividness ?? 0,
}));

const meta = {
  component: ShadeSpectrum<(typeof spectrumPhotos)[number]>,
  args: {
    photos: spectrumPhotos,
    measure: "average",
    extent: [0, 100],
    display: DEFAULT_COLOR_DISPLAY,
    onOpen: fn(),
  },
} satisfies Meta<typeof ShadeSpectrum<(typeof spectrumPhotos)[number]>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every photo pinned by its lightness and contrast. */
export const Default: Story = {};
