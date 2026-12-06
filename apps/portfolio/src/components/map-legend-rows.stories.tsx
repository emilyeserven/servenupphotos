import type { Meta, StoryObj } from "@storybook/react-vite";
import { MapLegendRows } from "#components/map-legend-rows";
import { GroupSymbol, PhotoSymbol } from "#components/map-legend-symbols";

const meta = {
  component: MapLegendRows,
  args: {
    rows: [
      [true, <PhotoSymbol key="photo" />, "Photo"],
      [true, <GroupSymbol key="group" />, "Group of photos", "Click a group to zoom in."],
    ],
  },
} satisfies Meta<typeof MapLegendRows>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two rows of the map's key, one with its (?) help. */
export const Default: Story = {};
