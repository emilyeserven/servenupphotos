import type { Meta, StoryObj } from "@storybook/react-vite";
import { PromptCard } from "#routes/lightroom-albums/import/-components/PromptCard";

const meta = { component: PromptCard } satisfies Meta<typeof PromptCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The prompt to give an LLM with screenshots of Lightroom's albums. */
export const Default: Story = {};
