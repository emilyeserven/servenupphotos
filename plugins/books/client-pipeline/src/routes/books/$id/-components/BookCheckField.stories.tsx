import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BookCheckField } from "#routes/books/$id/-components/BookCheckField";

const meta = {
  component: BookCheckField,
  args: {
    legend: "Page titles",
    label: "Show no page titles",
    checked: false,
    onChange: fn(),
    children: "Leaves every page untitled.",
  },
} satisfies Meta<typeof BookCheckField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One of the Info tab's checkbox settings. */
export const Default: Story = {};

/** Checked. */
export const Checked: Story = { args: { checked: true } };
