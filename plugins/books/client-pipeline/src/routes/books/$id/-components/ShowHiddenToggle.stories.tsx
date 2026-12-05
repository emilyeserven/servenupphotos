import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ShowHiddenToggle } from "#routes/books/$id/-components/ShowHiddenToggle";

const meta = {
  component: ShowHiddenToggle,
  args: { hidden: 3, on: false, onChange: fn() },
} satisfies Meta<typeof ShowHiddenToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three hidden pages, not shown. */
export const Default: Story = {};

/** Shown. */
export const On: Story = { args: { on: true } };
