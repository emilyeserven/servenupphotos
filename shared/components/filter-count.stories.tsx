import type { Meta, StoryObj } from "@storybook/react-vite";
import { FilterCount } from "#components/filter-count";

const meta = { component: FilterCount, args: { count: 3 } } satisfies Meta<typeof FilterCount>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How many filters are set. */
export const Default: Story = {};
