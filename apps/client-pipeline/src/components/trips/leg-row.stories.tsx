import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LegRow } from "#components/trips/leg-row";
import { StoryTripData, tripDates } from "#utils/story-trip-data";

/** The Trip's first leg. */
function Row() {
  return (
    <StoryTripData>
      {({ trip, days }) =>
        trip.legs[0] ? (
          <LegRow
            leg={trip.legs[0]}
            n={1}
            dates={tripDates(trip)}
            days={days}
            onChange={fn()}
            onRemove={fn()}
          />
        ) : null
      }
    </StoryTripData>
  );
}

const meta = { component: Row } satisfies Meta<typeof Row>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One leg of a Trip. */
export const Default: Story = {};
