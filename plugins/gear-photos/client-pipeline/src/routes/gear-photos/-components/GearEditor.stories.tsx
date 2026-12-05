import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearEditor } from "#routes/gear-photos/-components/GearEditor";
import { StoryGearData } from "#utils/StoryGearData";

/** The editor for the camera on the most photos, or for one with no picture yet. */
function Editor({ which }: { which: "pictured" | "bare" }) {
  return (
    <StoryGearData>
      {({ rows }) => {
        const row = rows.find((r) => (which === "pictured" ? r.file : !r.file)) ?? rows[0];
        return row ? <GearEditor row={row} /> : null;
      }}
    </StoryGearData>
  );
}

const meta = { component: Editor, args: { which: "pictured" } } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera with its picture and words. */
export const Pictured: Story = {};

/** A camera with no picture yet. */
export const NoPicture: Story = { args: { which: "bare" } };
