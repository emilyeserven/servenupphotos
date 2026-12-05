import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TripLabels } from "#components/trips/trip-labels";
import { tripDates } from "#utils/story-trip-data";

const trip = {
  id: "korea-2026-09-12",
  name: "Korea and Japan",
  start: "2026-09-12",
  end: "2026-09-24",
  legs: [],
  labels: [
    { name: "Seoul", start: "2026-09-12", end: "2026-09-20" },
    { name: "Busan", start: "2026-09-21", end: "2026-09-21" },
  ],
};

const meta = {
  component: TripLabels,
  args: { trip, dates: tripDates(trip), onChange: fn() },
} satisfies Meta<typeof TripLabels>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two labels over a Trip's days. */
export const Default: Story = {};
