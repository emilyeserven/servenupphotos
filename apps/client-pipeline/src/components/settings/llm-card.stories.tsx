import type { Meta, StoryObj } from "@storybook/react-vite";
import { LlmCard } from "#components/settings/llm-card";

const meta = { component: LlmCard } satisfies Meta<typeof LlmCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM features switch, as the sample settings have it: on. */
export const Default: Story = {};
