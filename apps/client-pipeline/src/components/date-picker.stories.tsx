import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DatePicker } from "#components/date-picker";

const meta = {
  component: DatePicker,
  args: { value: "2024-04-12", onChange: fn(), "aria-label": "Day" },
} satisfies Meta<typeof DatePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day picked. */
export const Default: Story = {};

/** No day yet. */
export const Empty: Story = { args: { value: "" } };
