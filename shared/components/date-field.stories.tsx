import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DateField } from "#components/date-field";

const meta = {
  component: DateField,
  args: {
    label: "From",
    value: new Date(2024, 3, 12),
    onChange: fn(),
    first: new Date(2019, 0, 1),
    last: new Date(2025, 11, 31),
  },
} satisfies Meta<typeof DateField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day picked. */
export const Default: Story = {};

/** No day picked yet. */
export const Empty: Story = { args: { value: undefined } };
