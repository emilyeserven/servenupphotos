import type { Meta, StoryObj } from "@storybook/react-vite";
import { DayGrid } from "#components/trip-lines/DayGrid";
import { StoryTripData } from "#utils/StoryTripData";

/** Every trip line day. */
function Grid() {
  return (
    <StoryTripData>
      {({ days, lines }) => <DayGrid days={[...days.values()]} lines={lines} stale={new Set()} />}
    </StoryTripData>
  );
}

const meta = { component: Grid } satisfies Meta<typeof Grid>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The days, with their trip lines. */
export const Default: Story = {};
