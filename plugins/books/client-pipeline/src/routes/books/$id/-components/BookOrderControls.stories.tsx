import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BookOrderControls } from "#routes/books/$id/-components/BookOrderControls";

const meta = {
  component: BookOrderControls,
  args: { inBook: 18, sorted: false, onSort: fn(), showInBook: true, onShowInBook: fn() },
} satisfies Meta<typeof BookOrderControls>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Sorting the photo pages into the book's order. */
export const Default: Story = {};

/** Already in the book's order. */
export const Sorted: Story = { args: { sorted: true } };
