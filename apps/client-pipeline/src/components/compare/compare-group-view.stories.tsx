import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompareGroupView } from "#components/compare/compare-group-view";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** The first compare group, from the /api fixtures. */
function View() {
  const compare = useCompareGroups();
  return <CompareGroupView name={compare.groups[0]?.name ?? ""} compare={compare} />;
}

const meta = { component: View, parameters: { route: { path: "/compare" } } } satisfies Meta<
  typeof View
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One compare group's photos side by side. */
export const Default: Story = {};
