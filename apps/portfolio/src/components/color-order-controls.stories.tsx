import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorOrderControls } from "#components/color-order-controls";

const meta = {
  component: ColorOrderControls,
  args: { sort: "color", secondary: "vivid", secondaryOrder: "desc" },
} satisfies Meta<typeof ColorOrderControls>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Sorted by color, then by vividness. */
export const Default: Story = {};

/** Sorted by vividness alone. */
export const VividOnly: Story = { args: { sort: "vivid", secondary: undefined } };
