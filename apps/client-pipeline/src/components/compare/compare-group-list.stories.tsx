import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompareGroupList, ReadProblems } from "#components/compare/compare-group-list";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** Every compare group, from the /api fixtures. */
function List() {
  return <CompareGroupList compare={useCompareGroups()} />;
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The compare groups. */
export const Default: Story = {};

/** Photo files that couldn't be read. */
export const Problems: Story = {
  render: () => <ReadProblems problems={["DSCF9999.json isn't JSON."]} />,
};
