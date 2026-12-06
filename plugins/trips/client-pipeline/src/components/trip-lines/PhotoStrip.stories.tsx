import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoStrip } from "#components/trip-lines/PhotoStrip";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** The day's photos in a strip, with the way between each. */
function Strip() {
  return (
    <StoryTripLineDay>
      {({ photos, draft, visits }) => (
        <PhotoStrip
          photos={photos}
          gaps={draft.gaps}
          onGap={fn()}
          onHover={fn()}
          visits={visits}
          onMove={fn()}
        />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: Strip } satisfies Meta<typeof Strip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's photos and stops. */
export const Default: Story = {};
