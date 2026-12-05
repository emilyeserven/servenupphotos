import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MonthCalendar } from "#components/month-calendar";

const meta = {
  component: MonthCalendar,
  args: {
    selected: new Date(2024, 3, 12),
    onSelect: fn(),
    first: new Date(2019, 0, 1),
    last: new Date(2025, 11, 31),
  },
} satisfies Meta<typeof MonthCalendar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A month with a day picked. */
export const Default: Story = {};

/** The days after the 20th can't be picked. */
export const Disabled: Story = { args: { disabled: { after: new Date(2024, 3, 20) } } };
