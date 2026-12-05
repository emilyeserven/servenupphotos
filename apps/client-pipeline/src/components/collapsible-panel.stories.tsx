import type { Meta, StoryObj } from "@storybook/react-vite";
import { CollapsiblePanel } from "#components/collapsible-panel";

const meta = {
  component: CollapsiblePanel,
  args: {
    title: "Undecided",
    count: "3 photos set aside",
    children: <p className="text-sm">The photos.</p>,
  },
} satisfies Meta<typeof CollapsiblePanel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A closed panel. */
export const Closed: Story = {};

/** An open panel. */
export const Open: Story = { args: { open: true } };
