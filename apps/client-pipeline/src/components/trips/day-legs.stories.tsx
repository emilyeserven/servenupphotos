import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DayLegs } from "#components/trips/day-legs";
import { StoryTripData, tripDates } from "#utils/story-trip-data";

/** A Trip's legs. */
function Legs() {
  return (
    <StoryTripData>
      {({ trip, days }) => (
        <DayLegs dates={tripDates(trip)} legs={trip.legs} days={days} onChange={fn()} />
      )}
    </StoryTripData>
  );
}

const meta = { component: Legs } satisfies Meta<typeof Legs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The legs between a Trip's days. */
export const Default: Story = {};
