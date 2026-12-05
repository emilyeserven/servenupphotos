import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PromptCopyButton } from "#components/edit-in-flight/prompt-copy-button";

const meta = {
  component: PromptCopyButton,
  args: {
    label: "Copy the title prompt",
    disabled: false,
    prompt: () => "Write a title.",
    onCopied: fn(),
  },
} satisfies Meta<typeof PromptCopyButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that copies a prompt. */
export const Default: Story = {};
