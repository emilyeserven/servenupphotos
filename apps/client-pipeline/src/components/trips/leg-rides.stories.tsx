import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LegRides } from "#components/trips/leg-rides";

const meta = {
  component: LegRides,
  args: {
    leg: {
      mode: "train",
      from: {
        day: "2026-09-20",
        spot: { latitude: 37.5539, longitude: 126.9699, label: "Seoul Station" },
      },
      to: { day: "2026-09-21", spot: { latitude: 35.1156, longitude: 129.0426, label: "Busan" } },
    },
    ends: [
      [126.9699, 37.5539],
      [129.0426, 35.1156],
    ],
    onChange: fn(),
  },
} satisfies Meta<typeof LegRides>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A train leg with no rides set. */
export const Default: Story = {};
