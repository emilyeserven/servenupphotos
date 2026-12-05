import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorBar } from "#components/color-bar";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: ColorBar,
  args: { palette: storyPhotos.find((photo) => photo.palette.length > 2)?.palette ?? [] },
} satisfies Meta<typeof ColorBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's colors as a bar, each as wide as its share. */
export const Default: Story = {};
