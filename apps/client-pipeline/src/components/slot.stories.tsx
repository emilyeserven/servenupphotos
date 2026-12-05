import type { Meta, StoryObj } from "@storybook/react-vite";
import { Slot } from "#components/slot";

/** The Dashboard's cards slot, which draws every plugin's card. */
function DashboardCards() {
  return <Slot id="dashboard.cards" />;
}

const meta = { component: DashboardCards } satisfies Meta<typeof DashboardCards>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What the plugins put in the Dashboard's cards slot. */
export const Default: Story = {};
