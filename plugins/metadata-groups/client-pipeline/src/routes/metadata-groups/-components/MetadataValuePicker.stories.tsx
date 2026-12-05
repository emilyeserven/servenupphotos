import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MetaValuePicker } from "#routes/metadata-groups/-components/MetadataValuePicker";
import { StoryMetaFieldData } from "#routes/metadata-groups/-utils/StoryMetaFieldData";

/** The lens picker for the Canon lenses group, inside Lenses by brand. */
function Picker() {
  return (
    <StoryMetaFieldData field="lens">
      {({ info, groups, values, group }) => (
        <MetaValuePicker
          info={info}
          values={values}
          chosen={group("lens-canon").values}
          groups={groups}
          groupId="lens-canon"
          parent="lens-brand"
          onChange={fn()}
        />
      )}
    </StoryMetaFieldData>
  );
}

const meta = { component: Picker } satisfies Meta<typeof Picker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A group's lenses chosen among those in its parent. */
export const Default: Story = {};
