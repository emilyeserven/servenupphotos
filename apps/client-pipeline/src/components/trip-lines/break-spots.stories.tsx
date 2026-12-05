import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BreakSpots } from "#components/trip-lines/break-spots";
import { StoryTripLineDay, storyAround, storyStripEnds } from "#utils/story-trip-line";

/** Where a break in the day's line ends and starts again. */
function Spots() {
  return (
    <StoryTripLineDay>
      {({ draft, photos }) => (
        <BreakSpots
          draft={draft}
          onChange={fn()}
          around={storyAround(photos)}
          spots={storyStripEnds}
        />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: Spots } satisfies Meta<typeof Spots>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A break's two spots. */
export const Default: Story = {};
