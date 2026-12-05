import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ClearFilterButton } from "#components/clear-filter-button";

const meta = {
  component: ClearFilterButton,
  args: { label: "Clear When", onClear: fn() },
} satisfies Meta<typeof ClearFilterButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button beside a filter that's set. */
export const Default: Story = {};
