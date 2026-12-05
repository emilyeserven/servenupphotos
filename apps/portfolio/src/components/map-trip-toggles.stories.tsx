import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MapTripToggles } from "#components/map-trip-toggles";
import { DEFAULT_MAP_DISPLAY } from "#utils/map-display";
import { placedPhotos } from "#utils/map-photos";

const meta = {
  component: MapTripToggles,
  args: { photos: placedPhotos, display: DEFAULT_MAP_DISPLAY, onDisplayChange: fn() },
} satisfies Meta<typeof MapTripToggles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Places menu's Trip tab: each Trip's lines to show or hide. */
export const Default: Story = {};
