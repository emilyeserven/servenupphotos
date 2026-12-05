import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GearList } from "#routes/gear-photos/-components/GearList";
import { StoryGearData } from "#utils/StoryGearData";

/** The cameras the sample photos name, the first chosen. */
function List() {
  return (
    <StoryGearData>
      {({ rows }) => (
        <GearList kind="camera" onKind={fn()} rows={rows} chosen={rows[0]?.name} onChoose={fn()} />
      )}
    </StoryGearData>
  );
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The cameras, with how many photos name each. */
export const Default: Story = {};
