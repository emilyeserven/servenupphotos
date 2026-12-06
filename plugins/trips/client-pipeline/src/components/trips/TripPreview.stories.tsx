import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripPreview } from "#components/trips/TripPreview";
import { StoryTripData } from "#utils/StoryTripData";

/** The first Trip with legs, as the Trips list shows it. */
function Preview() {
  return (
    <StoryTripData>
      {({ trip, days, lines }) => <TripPreview trip={trip} dayLines={{ days, lines }} />}
    </StoryTripData>
  );
}

const meta = { component: Preview } satisfies Meta<typeof Preview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Trip's card in the list. */
export const Default: Story = {};
