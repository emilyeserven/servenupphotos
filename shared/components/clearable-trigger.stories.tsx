import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ClearableTrigger, SwapOut, TriggerArrows } from "#components/clearable-trigger";

const meta = {
  component: ClearableTrigger,
  args: {
    label: "When",
    count: 1,
    onClear: fn(),
    children: (
      <button type="button" className="rounded-md border px-3 py-1 text-sm">
        When: 2024
      </button>
    ),
  },
} satisfies Meta<typeof ClearableTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A filter button with one choice set, so it can be cleared. */
export const Set: Story = {};

/** A filter button with nothing set. */
export const Unset: Story = { args: { count: 0 } };

/** The arrows that swap for a clear button once a filter is set. */
export const Arrows: Story = {
  render: () => (
    <SwapOut clearable>
      <TriggerArrows clearable />
    </SwapOut>
  ),
};
