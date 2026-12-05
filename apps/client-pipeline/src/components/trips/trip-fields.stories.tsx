import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TripFields } from "#components/trips/trip-fields";

const meta = {
  component: TripFields,
  args: {
    trip: {
      id: "korea-2026-09-12",
      name: "Korea and Japan",
      start: "2026-09-12",
      end: "2026-10-02",
      legs: [],
      labels: [],
    },
    onChange: fn(),
  },
} satisfies Meta<typeof TripFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Trip's name and days. */
export const Default: Story = {};
