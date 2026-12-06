import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MapPlacePicker } from "#components/MapPlacePicker";
import { DEFAULT_MAP_DISPLAY } from "@servenup/portfolio/src/utils/map-display";
import { placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

const meta = {
  component: MapPlacePicker,
  args: {
    photos: placedPhotos,
    onPick: fn(),
    onHover: fn(),
    display: DEFAULT_MAP_DISPLAY,
    onDisplayChange: fn(),
  },
} satisfies Meta<typeof MapPlacePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Places menu, by country or by Trip. */
export const Default: Story = {};
