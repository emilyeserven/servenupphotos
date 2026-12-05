import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SavedPrompts } from "#components/describe-style/saved-prompts";

const meta = {
  component: SavedPrompts,
  args: { count: "12", focus: "light and color", onLoad: fn() },
} satisfies Meta<typeof SavedPrompts>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The saved style prompts. */
export const Default: Story = {};
