import type { Meta, StoryObj } from "@storybook/react-vite";
import { LlmOffNote, LlmOnly, LlmPage } from "#components/llm-gate";

const meta = {
  component: LlmOnly,
  args: { children: "An LLM feature, shown while the LLM features are on." },
} satisfies Meta<typeof LlmOnly>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An LLM feature, drawn while the switch is on (as the sample settings have it). */
export const On: Story = {};

/** A page that's only an LLM feature. */
export const Page: Story = { render: (args) => <LlmPage>{args.children}</LlmPage> };

/** What an LLM feature shows in its place while the LLM features are off. */
export const OffNote: Story = { render: () => <LlmOffNote /> };
