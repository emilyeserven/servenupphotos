import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calendar } from "#components/ui/calendar";

const meta = {
  component: Calendar,
  args: { mode: "single", selected: new Date(2024, 3, 12), defaultMonth: new Date(2024, 3, 1) },
} satisfies Meta<typeof Calendar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A month with one day picked. */
export const Default: Story = {};
