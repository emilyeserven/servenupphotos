import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompareCard } from "#components/dashboard/compare-card";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** The Dashboard's Compare card, from the /api fixtures. */
function Card() {
  return <CompareCard compare={useCompareGroups()} />;
}

const meta = { component: Card } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The compare groups waiting for a pick. */
export const Default: Story = {};
