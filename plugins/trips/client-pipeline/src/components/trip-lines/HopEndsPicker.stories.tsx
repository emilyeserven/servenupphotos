import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { HopEndsPicker } from "#components/trip-lines/HopEndsPicker";

const meta = {
  component: HopEndsPicker,
  args: {
    ask: { mode: "train", from: [135.7586, 34.9858], to: [135.7727, 34.9671] },
    shown: true,
    ends: {},
    onEnds: fn(),
  },
} satisfies Meta<typeof HopEndsPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking where a ride boards and gets off. */
export const Default: Story = {};
