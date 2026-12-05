import type { Meta, StoryObj } from "@storybook/react-vite";
import { useGroups } from "#hooks/use-groups";
import { CompareGroupList } from "#routes/compare/-components/CompareGroupList";

/** Every compare group, from the /api fixtures. */
function List() {
  return <CompareGroupList compare={useGroups()} />;
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The compare groups. */
export const Default: Story = {};
