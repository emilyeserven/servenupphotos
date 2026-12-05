import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calendar } from "#components/ui/calendar";

const meta = {
  component: Calendar,
  args: {
    mode: "range",
    selected: { from: new Date(2024, 3, 10), to: new Date(2024, 3, 14) },
    defaultMonth: new Date(2024, 3, 1),
  },
} satisfies Meta<typeof Calendar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A month with a range of days picked. */
export const Range: Story = {};
