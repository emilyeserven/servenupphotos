import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ShapeTools } from "#components/trip-lines/ShapeTools";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** The tools that change the line's shape. */
function Tools() {
  return (
    <StoryTripLineDay>
      {({ day, draft, segments }) => (
        <ShapeTools
          day={day.day}
          draft={draft}
          segments={segments}
          onChange={fn()}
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

/** The shape tools. */
export const Default: Story = {};
