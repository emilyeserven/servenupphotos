import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StationStopAdder } from "#components/trip-lines/station-stop-adder";

const meta = {
  component: StationStopAdder,
  args: { near: { latitude: 34.9858, longitude: 135.7586 }, onAdd: fn() },
} satisfies Meta<typeof StationStopAdder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Adding a station as a stop. */
export const Default: Story = {};
