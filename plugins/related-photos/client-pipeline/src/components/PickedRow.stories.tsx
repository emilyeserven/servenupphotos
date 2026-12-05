import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PickedRow } from "#components/PickedRow";
import { StoryRelatedData } from "#utils/StoryRelatedData";

/** Three saved photos picked, with a note on the first. */
function Row() {
  return (
    <StoryRelatedData>
      {({ byId }) => (
        <PickedRow
          picks={[...byId.keys()].slice(1, 4).map((id, i) => ({
            id,
            note: i === 0 ? "The same bridge, the next morning." : "",
          }))}
          byId={byId}
          onChange={fn()}
        />
      )}
    </StoryRelatedData>
  );
}

const meta = { component: Row } satisfies Meta<typeof Row>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos picked by hand, in order, with their notes. */
export const Default: Story = {};
