import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SideToggle } from "#components/timezone-shift/side-toggle";

const meta = {
  component: SideToggle,
  args: { value: "before", onChange: fn(), label: "DSCF1234.jpg" },
} satisfies Meta<typeof SideToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Before the zone change. */
export const Before: Story = {};

/** Left as it is. */
export const Skip: Story = { args: { value: "skip" } };
