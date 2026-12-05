import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LegRoute } from "#components/trips/leg-route";

const meta = {
  component: LegRoute,
  args: {
    leg: {
      mode: "ferry",
      from: { day: "2026-09-21", spot: { latitude: 35.1, longitude: 129.04, label: "Busan" } },
      to: { day: "2026-09-22", spot: { latitude: 33.95, longitude: 130.94, label: "Shimonoseki" } },
    },
    ends: [
      [129.04, 35.1],
      [130.94, 33.95],
    ],
    onChange: fn(),
  },
} satisfies Meta<typeof LegRoute>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A ferry leg's route. */
export const Default: Story = {};
