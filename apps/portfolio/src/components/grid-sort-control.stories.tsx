import type { Meta, StoryObj } from "@storybook/react-vite";
import { GridSortControl } from "#components/grid-sort-control";

const meta = { component: GridSortControl, args: { sort: "newest", order: "desc" } } satisfies Meta<
  typeof GridSortControl
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Newest first. */
export const Default: Story = {};

/** Sorted by color. */
export const ByColor: Story = { args: { sort: "color", order: "asc" } };
