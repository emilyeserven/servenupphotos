import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LegEndField } from "#components/trips/leg-end";
import { StoryTripData, tripDates } from "#utils/story-trip-data";

/** Where the Trip's first leg starts. */
function End() {
  return (
    <StoryTripData>
      {({ trip, days }) => {
        const leg = trip.legs[0];
        if (!leg) return null;
        const photos = days.get(leg.from.day)?.photos ?? [];
        return (
          <LegEndField
            title="From"
            mode={leg.mode}
            end={leg.from}
            dates={tripDates(trip)}
            photo={photos[0]}
            photoWord="last"
            photos={photos}
            onChange={fn()}
          />
        );
      }}
    </StoryTripData>
  );
}

const meta = { component: End } satisfies Meta<typeof End>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One end of a leg. */
export const Default: Story = {};
