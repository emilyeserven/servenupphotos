import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LeftPagesField } from "#routes/books/$id/-components/LeftPagesField";
import { storyLayout } from "@servenup/books-shared/src/utils/story-book";

const meta = {
  component: LeftPagesField,
  args: { layout: storyLayout, onLeftPages: fn(), editing: "right", onEditing: fn() },
} satisfies Meta<typeof LeftPagesField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How a layout draws left pages, editing the right ones. */
export const Default: Story = {};
