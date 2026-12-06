import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Visits } from "#components/trip-lines/Visits";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** The day's stops. */
function DayVisits() {
  return (
    <StoryTripLineDay>
      {({ day, draft }) => (
        <Visits day={day} draft={draft} onChange={fn()} picking={false} onPicking={fn()} />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: DayVisits } satisfies Meta<typeof DayVisits>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Restaurants, cafes and sights along the day. */
export const Default: Story = {};
