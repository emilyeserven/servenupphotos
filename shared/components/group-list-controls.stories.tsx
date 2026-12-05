import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GroupListControls, groupSorts } from "#components/group-list-controls";

const sorts = groupSorts("tag");

const meta = {
  component: GroupListControls,
  args: { noun: "tags", query: "", onQuery: fn(), sorts, sort: sorts[0]![0], onSort: fn() },
} satisfies Meta<typeof GroupListControls>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The search box and sort for a list of tags. */
export const Default: Story = {};

/** A search typed in. */
export const Searching: Story = { args: { query: "temple" } };
