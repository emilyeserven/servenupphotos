import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MoreFilters } from "#components/more-filters";

const meta = {
  component: MoreFilters,
  args: { count: 2, onClear: fn(), children: <p className="p-2 text-sm">More filters go here.</p> },
} satisfies Meta<typeof MoreFilters>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The More filters button with two set. */
export const Default: Story = {};

/** Nothing set. */
export const None: Story = { args: { count: 0 } };
