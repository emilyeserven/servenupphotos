import type { Meta, StoryObj } from "@storybook/react-vite";
import { MapLegend } from "#components/MapLegend";
import { DEFAULT_MAP_DISPLAY } from "@servenup/portfolio/src/utils/map-display";
import { placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

const meta = {
  component: MapLegend,
  args: {
    photos: placedPhotos,
    display: DEFAULT_MAP_DISPLAY,
    onDisplayChange: () => {},
    area: { hovered: false },
  },
} satisfies Meta<typeof MapLegend>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Map's legend. */
export const Default: Story = {};
