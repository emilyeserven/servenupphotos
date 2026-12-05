import type { Meta, StoryObj } from "@storybook/react-vite";
import { AskLlmCard } from "#components/small-tags/ask-llm-card";
import { storySmallTag, storyTagLibrary } from "#utils/story-small-tags";

const meta = {
  component: AskLlmCard,
  args: { library: storyTagLibrary, small: [storySmallTag] },
} satisfies Meta<typeof AskLlmCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Asking the LLM what to do with the small tags. */
export const Default: Story = {};
