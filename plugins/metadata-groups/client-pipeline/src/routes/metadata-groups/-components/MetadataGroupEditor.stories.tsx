import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MetaGroupEditor } from "#routes/metadata-groups/-components/MetadataGroupEditor";
import { StoryMetaFieldData } from "#routes/metadata-groups/-utils/StoryMetaFieldData";
import type { MetaField } from "@servenup/shared/utils/metadata-groups";

/** The editor for a saved group, or for a new one when no ID is given. */
function Editor({ field, id }: { field: MetaField; id?: string }) {
  return (
    <StoryMetaFieldData field={field}>
      {({ info, values, groups, group }) => (
        <MetaGroupEditor
          info={info}
          group={id ? group(id) : undefined}
          values={values}
          groups={groups}
          onSaved={fn()}
          onRemoved={fn()}
        />
      )}
    </StoryMetaFieldData>
  );
}

const meta = {
  component: Editor,
  args: { field: "lens", id: "lens-canon" },
} satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A group of lenses, chosen one by one. */
export const Values: Story = {};

/** A group of apertures, chosen as a range. */
export const Range: Story = { args: { field: "aperture", id: "aperture-fast" } };

/** A new group. */
export const New: Story = { args: { id: undefined } };
