import type { Meta, StoryObj } from "@storybook/react-vite";
import { HopRideRows } from "#components/trip-lines/hop-ride-rows";

const meta = {
  component: HopRideRows,
  args: {
    hop: {
      mode: "train",
      photos: [],
      start: { latitude: 34.9858, longitude: 135.7586, label: "Kyoto Station" },
      end: { latitude: 34.9671, longitude: 135.7727, label: "Inari" },
      line: { id: 1, name: "JR Nara Line" },
    },
  },
} satisfies Meta<typeof HopRideRows>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One ride's line and stations. */
export const Default: Story = {};
