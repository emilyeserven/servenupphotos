import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PagesViewToggle } from "#routes/books/$id/-components/PagesViewToggle";

const meta = {
  component: PagesViewToggle,
  args: { grid: false, onGrid: fn() },
} satisfies Meta<typeof PagesViewToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pages listed one by one. */
export const List: Story = {};

/** As a grid. */
export const Grid: Story = { args: { grid: true } };
