import type { Meta, StoryObj } from "@storybook/react-vite";
import { MetaUncovered } from "#routes/metadata-groups/-components/MetadataUncovered";
import { uncoveredValues } from "#routes/metadata-groups/-utils/meta-groups";
import { StoryMetaFieldData } from "#routes/metadata-groups/-utils/StoryMetaFieldData";

/** The lenses no group has, or none left out. */
function Uncovered({ covered }: { covered: boolean }) {
  return (
    <StoryMetaFieldData field="lens">
      {({ info, groups, values }) => (
        <MetaUncovered
          info={info}
          values={covered ? [] : uncoveredValues(values, groups)}
          outside="any group"
          inside="a group"
        />
      )}
    </StoryMetaFieldData>
  );
}

const meta = { component: Uncovered, args: { covered: false } } satisfies Meta<typeof Uncovered>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The lenses in no group, with how many photos have each. */
export const Default: Story = {};

/** Every lens in a group. */
export const AllCovered: Story = { args: { covered: true } };
