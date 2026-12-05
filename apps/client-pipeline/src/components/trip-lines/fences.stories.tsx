import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Fences } from "#components/trip-lines/fences";
import { StoryTripLineDay } from "#utils/story-trip-line";

/** The day's fenced areas. */
function DayFences() {
  return (
    <StoryTripLineDay>
      {({ day, draft }) => <Fences day={day} draft={draft} onChange={fn()} />}
    </StoryTripLineDay>
  );
}

const meta = { component: DayFences } satisfies Meta<typeof DayFences>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Areas whose photos are walked around in. */
export const Default: Story = {};
