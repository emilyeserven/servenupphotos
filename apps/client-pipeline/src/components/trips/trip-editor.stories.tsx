import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TripEditor } from "#components/trips/trip-editor";
import { StoryTripData } from "#utils/story-trip-data";

/** Editing the first Trip with legs. */
function Editor() {
  return (
    <StoryTripData>
      {({ trip, all, days, lines }) => (
        <TripEditor
          trip={trip}
          others={all.filter((t) => t.id !== trip.id)}
          days={days}
          lines={lines}
          countPhotos={() => 42}
          legacy={false}
          onSaved={fn()}
          onRemoved={fn()}
        />
      )}
    </StoryTripData>
  );
}

const meta = { component: Editor } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Trip's name, days, labels and legs. */
export const Default: Story = {};
