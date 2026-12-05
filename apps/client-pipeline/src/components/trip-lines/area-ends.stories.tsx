import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AreaEnds } from "#components/trip-lines/area-ends";
import { StoryTripLineDay } from "#utils/story-trip-line";

/** Where a walk around an area goes in and out, for the day's first photos. */
function Ends() {
  return (
    <StoryTripLineDay>
      {({ photos, draft }) => (
        <AreaEnds
          ids={photos.slice(0, 3).map((photo) => photo.id)}
          draft={draft}
          onChange={fn()}
          onPicking={fn()}
        />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: Ends } satisfies Meta<typeof Ends>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An area's entrance and exit. */
export const Default: Story = {};
