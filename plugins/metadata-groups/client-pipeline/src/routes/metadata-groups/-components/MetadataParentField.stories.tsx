import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MetaParentField } from "#routes/metadata-groups/-components/MetadataParentField";
import { StoryMetaFieldData } from "#routes/metadata-groups/-utils/StoryMetaFieldData";

/** The parent picker of the Canon lenses group. */
function Parent() {
  return (
    <StoryMetaFieldData field="lens">
      {({ info, groups }) => (
        <MetaParentField
          info={info}
          groups={groups}
          groupId="lens-canon"
          parent="lens-brand"
          onChange={fn()}
        />
      )}
    </StoryMetaFieldData>
  );
}

const meta = { component: Parent } satisfies Meta<typeof Parent>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A group inside Lenses by brand. */
export const Default: Story = {};
