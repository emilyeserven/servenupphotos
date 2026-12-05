import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { WeeksSelect } from "#components/calendar-weeks";

const meta = { component: WeeksSelect, args: { weeks: 4, onWeeks: fn() } } satisfies Meta<
  typeof WeeksSelect
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How many weeks the calendar shows. */
export const Default: Story = {};
