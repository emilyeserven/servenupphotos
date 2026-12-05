import type { Meta, StoryObj } from "@storybook/react-vite";
import { TimezoneShiftCard } from "#components/timezone-shift/timezone-shift-card";

const meta = { component: TimezoneShiftCard } satisfies Meta<typeof TimezoneShiftCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Timezone Shift tool. */
export const Default: Story = {};
