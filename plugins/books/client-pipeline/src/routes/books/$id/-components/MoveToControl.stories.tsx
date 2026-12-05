import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MoveToControl } from "#routes/books/$id/-components/MoveToControl";

const meta = {
  component: MoveToControl,
  args: { name: "Kyoto", position: 3, total: 24, onMoveTo: fn() },
} satisfies Meta<typeof MoveToControl>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Moving a page to a place among the photo pages. */
export const Default: Story = {};
