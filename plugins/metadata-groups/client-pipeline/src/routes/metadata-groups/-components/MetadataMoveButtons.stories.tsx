import type { Meta, StoryObj } from "@storybook/react-vite";
import { MetaMoveButtons } from "#routes/metadata-groups/-components/MetadataMoveButtons";
import { StoryMetaFieldData } from "#routes/metadata-groups/-utils/StoryMetaFieldData";

/** The move buttons of the Canon lenses group. */
function Move() {
  return (
    <StoryMetaFieldData field="lens">
      {({ groups, group }) => <MetaMoveButtons group={group("lens-canon")} groups={groups} />}
    </StoryMetaFieldData>
  );
}

const meta = { component: Move } satisfies Meta<typeof Move>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Moving a group up or down among its siblings. */
export const Default: Story = {};
