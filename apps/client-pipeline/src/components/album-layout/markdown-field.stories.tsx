import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MarkdownField } from "#components/album-layout/markdown-field";

const meta = {
  component: MarkdownField,
  args: { label: "Text above", value: "## Day one\n\nWe landed at **dusk**.", onChange: fn() },
} satisfies Meta<typeof MarkdownField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Some Markdown. */
export const Default: Story = {};

/** No text yet. */
export const Empty: Story = { args: { value: "" } };
