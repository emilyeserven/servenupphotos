import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompareCard } from "#components/CompareCard";
import { useGroups } from "#hooks/use-groups";

/** The Dashboard's Compare card, from the /api fixtures. */
function Card() {
  return <CompareCard compare={useGroups()} />;
}

const meta = { component: Card } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The compare groups waiting for a pick. */
export const Default: Story = {};
