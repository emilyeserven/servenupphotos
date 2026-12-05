import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PickCount } from "#components/bulk-tagging/pick-count";

const meta = {
  component: PickCount,
  args: { value: "20", disabled: false, onChange: fn() },
} satisfies Meta<typeof PickCount>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How many photos to pick. */
export const Default: Story = {};
