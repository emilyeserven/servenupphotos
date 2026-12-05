import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DateTimePicker } from "#components/date-time-picker";

const meta = {
  component: DateTimePicker,
  args: { value: "2024-04-12T06:30", onChange: fn() },
} satisfies Meta<typeof DateTimePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day and time picked. */
export const Default: Story = {};

/** Disabled. */
export const Disabled: Story = { args: { disabled: true } };
