import type { Meta, StoryObj } from "@storybook/react-vite";
import { DraftsCard } from "#components/dashboard/drafts-card";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** The Dashboard's Drafts card, from the /api fixtures. */
function Card() {
  return <DraftsCard compare={useCompareGroups()} />;
}

const meta = { component: Card } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The drafts waiting for their details. */
export const Default: Story = {};
