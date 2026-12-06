import type { Meta, StoryObj } from "@storybook/react-vite";
import { DayEditor, type EditorPart } from "#components/trip-lines/DayEditor";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** Editing the day's route or stops. */
function Editor({ part }: { part: EditorPart }) {
  return (
    <StoryTripLineDay>
      {({ day, line }) => <DayEditor day={day} line={line} part={part} />}
    </StoryTripLineDay>
  );
}

const meta = {
  component: Editor,
  args: { part: "route" },
  parameters: { route: { path: "/trips/$day/$part", url: "/trips/2026-09-22/route" } },
} satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The route editor. */
export const Route: Story = {};

/** The stops editor. */
export const Stops: Story = { args: { part: "stops" } };
