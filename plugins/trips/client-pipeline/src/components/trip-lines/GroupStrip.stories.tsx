import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GroupStrip } from "#components/trip-lines/GroupStrip";
import { StoryTripLineDay, storyStripEnds } from "#utils/StoryTripLineDay";

/** The day's photos, grouped by place. */
function Strip() {
  return (
    <StoryTripLineDay>
      {({ photos, draft }) => (
        <GroupStrip
          photos={photos}
          draft={draft}
          onChange={fn()}
          onHover={fn()}
          onFocus={fn()}
          onMove={fn()}
          spots={storyStripEnds}
        />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: Strip } satisfies Meta<typeof Strip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos in groups. */
export const Default: Story = {};
