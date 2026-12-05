import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripMap } from "#components/trips/trip-map";
import { StoryTripData } from "#utils/story-trip-data";

/** The first Trip with legs on the map. */
function TripOnMap() {
  return (
    <StoryTripData>
      {({ trip, days, lines }) => <TripMap trip={trip} days={[...days.values()]} lines={lines} />}
    </StoryTripData>
  );
}

const meta = { component: TripOnMap } satisfies Meta<typeof TripOnMap>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Trip's days and legs on the map. */
export const Default: Story = {};
