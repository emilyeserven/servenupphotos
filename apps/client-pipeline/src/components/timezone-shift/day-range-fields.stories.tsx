import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DayRangeFields } from "#components/timezone-shift/day-range-fields";

const meta = {
  component: DayRangeFields,
  args: { value: { from: "2026-09-22", to: "2026-09-24" }, onChange: fn(), count: 38 },
} satisfies Meta<typeof DayRangeFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three days with 38 photos. */
export const Default: Story = {};
