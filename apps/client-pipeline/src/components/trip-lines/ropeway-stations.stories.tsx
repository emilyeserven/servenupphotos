import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RopewayStations } from "#components/trip-lines/ropeway-stations";

const meta = {
  component: RopewayStations,
  args: {
    hop: {
      mode: "ropeway",
      photos: [],
      start: { latitude: 35.6, longitude: 139.2, label: "Base" },
      end: { latitude: 35.61, longitude: 139.21, label: "Summit" },
    },
    onPicking: fn(),
    onStation: fn(),
  },
} satisfies Meta<typeof RopewayStations>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A ropeway's two stations. */
export const Default: Story = {};
