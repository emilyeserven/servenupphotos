import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MetaRangePicker } from "#routes/metadata-groups/-components/MetadataRangePicker";
import { StoryMetaFieldData } from "#routes/metadata-groups/-utils/StoryMetaFieldData";
import type { MetaField } from "@servenup/shared/utils/metadata-groups";

/** The range picker for a field's first group. */
function Range({ field }: { field: MetaField }) {
  return (
    <StoryMetaFieldData field={field}>
      {({ info, values, groups }) => (
        <MetaRangePicker
          info={info}
          values={values}
          range={groups[0]?.range ?? { min: 1 }}
          onChange={fn()}
        />
      )}
    </StoryMetaFieldData>
  );
}

const meta = { component: Range, args: { field: "focalLength" } } satisfies Meta<typeof Range>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A focal length range, with how many photos each length has. */
export const FocalLength: Story = {};

/** An aperture range. */
export const Aperture: Story = { args: { field: "aperture" } };

/** An exposure range, in seconds. */
export const Exposure: Story = { args: { field: "exposure" } };
