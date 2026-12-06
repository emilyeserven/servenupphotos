import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { HopLines } from "#components/trip-lines/HopLines";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** The rides between the day's photos. */
function Hops() {
  return (
    <StoryTripLineDay>
      {({ photos, draft, segments }) => (
        <HopLines
          photos={photos}
          draft={draft}
          segments={segments}
          onChange={fn()}
          onPicking={fn()}
        />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: Hops } satisfies Meta<typeof Hops>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Each ride's line. */
export const Default: Story = {};
