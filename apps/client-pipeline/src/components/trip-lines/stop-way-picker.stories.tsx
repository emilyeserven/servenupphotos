import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StopsWithWays } from "#components/trip-lines/stop-way-picker";

const meta = {
  component: StopsWithWays,
  args: {
    visits: [
      { name: "Ichiran", kind: "restaurant", latitude: 35.0036, longitude: 135.7686 },
      { name: "% Arabica", kind: "cafe", latitude: 35.0012, longitude: 135.7788, mode: "bus" },
    ],
    gap: "walk",
    onWay: fn(),
    onMove: fn(),
    onOff: fn(),
  },
} satisfies Meta<typeof StopsWithWays>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two stops between photos, one reached by bus. */
export const Default: Story = {};
