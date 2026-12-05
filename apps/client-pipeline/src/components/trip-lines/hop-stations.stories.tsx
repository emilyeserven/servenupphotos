import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { HopStations } from "#components/trip-lines/hop-stations";

const meta = {
  component: HopStations,
  args: {
    hop: {
      mode: "train",
      photos: [],
      start: { latitude: 34.9858, longitude: 135.7586 },
      end: { latitude: 34.9671, longitude: 135.7727 },
      line: { id: 1, name: "JR Nara Line" },
    },
    disabled: false,
    onChange: fn(),
  },
} satisfies Meta<typeof HopStations>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing where a ride boards and gets off. */
export const Default: Story = {};
