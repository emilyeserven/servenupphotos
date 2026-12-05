import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompareGroupList, ReadProblems } from "#routes/compare/-components/CompareGroupList";
import { useGroups } from "#hooks/use-groups";

/** Every compare group, from the /api fixtures. */
function List() {
  return <CompareGroupList compare={useGroups()} />;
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
