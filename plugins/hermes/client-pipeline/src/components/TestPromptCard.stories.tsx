import type { Meta, StoryObj } from "@storybook/react-vite";
import { TestPromptCard } from "#components/TestPromptCard";

const meta = { component: TestPromptCard } satisfies Meta<typeof TestPromptCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The test prompt, ready to send. */
export const Default: Story = {};
