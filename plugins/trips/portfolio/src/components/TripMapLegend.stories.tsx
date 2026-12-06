import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripMapLegend } from "#components/TripMapLegend";
import { DEFAULT_MAP_DISPLAY } from "@servenup/portfolio/src/utils/map-display";
import { placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

const meta = {
  component: TripMapLegend,
  args: {
    photos: placedPhotos,
    display: DEFAULT_MAP_DISPLAY,
    onDisplayChange: () => {},
    dark: false,
    listed: new Set<string>(),
  },
} satisfies Meta<typeof TripMapLegend>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The key's rows for every kind of trip line the photos' days have, once the lines load. */
export const Default: Story = {};
