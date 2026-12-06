import type { Meta, StoryObj } from "@storybook/react-vite";
import { RouteMap } from "#components/trip-lines/RouteMap";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** The day's route on the map. */
function Route() {
  return (
    <StoryTripLineDay>
      {({ day, photos, segments, visits }) => (
        <RouteMap day={day.day} photos={photos} segments={segments} ends={[]} visits={visits} />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: Route } satisfies Meta<typeof Route>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's photos, stops and lines on the map. */
export const Default: Story = {};
