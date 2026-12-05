import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FeedDayPicker } from "#components/feed-day-picker";

const meta = {
  component: FeedDayPicker,
  args: { day: "2026-12-01", today: "2026-12-05", onChange: fn() },
} satisfies Meta<typeof FeedDayPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking the day an Instagram feed starts. */
export const Default: Story = {};
