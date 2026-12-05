import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { VisitChips } from "#components/trip-lines/visit-chips";

const meta = {
  component: VisitChips,
  args: {
    visits: [
      { name: "Ichiran", kind: "restaurant", latitude: 35.0036, longitude: 135.7686 },
      { name: "% Arabica", kind: "cafe", latitude: 35.0012, longitude: 135.7788 },
    ],
    onMove: fn(),
    onOff: fn(),
  },
} satisfies Meta<typeof VisitChips>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two stops between photos. */
export const Default: Story = {};
