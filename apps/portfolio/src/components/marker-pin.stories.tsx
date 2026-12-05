import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MarkerPin } from "#components/marker-pin";
import { DEFAULT_COLOR_DISPLAY } from "#utils/color-display";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const photos = storyPhotos.slice(0, 5);

const meta = {
  component: MarkerPin<(typeof photos)[number]>,
  args: {
    marker: { members: [0], at: { x: 0.5, y: 0.5 } },
    photos,
    size: 56,
    display: DEFAULT_COLOR_DISPLAY,
    onOpen: fn(),
    onZoomIn: fn(),
  },
  decorators: [
    (Story) => (
      <div className="relative h-40 w-40">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MarkerPin<(typeof photos)[number]>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo's pin. */
export const Photo: Story = {};

/** A group of photos' pin, with its count. */
export const Group: Story = {
  args: { marker: { members: [0, 1, 2, 3, 4], at: { x: 0.5, y: 0.5 } } },
};
