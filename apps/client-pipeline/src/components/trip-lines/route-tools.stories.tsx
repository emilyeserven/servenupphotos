import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MapTools } from "#components/trip-lines/route-tools";
import { StoryTripLineDay } from "#utils/story-trip-line";

/** The tools over the route map. */
function Tools() {
  return (
    <StoryTripLineDay>
      {({ day, draft, segments }) => (
        <MapTools
          part="route"
          day={day}
          draft={draft}
          segments={segments}
          onChange={fn()}
          onPicking={fn()}
          addingVia={false}
          onAddingVia={fn()}
        />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: Tools } satisfies Meta<typeof Tools>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The route map's tools. */
export const Default: Story = {};
