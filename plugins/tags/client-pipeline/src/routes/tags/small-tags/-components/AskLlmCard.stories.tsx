import type { Meta, StoryObj } from "@storybook/react-vite";
import { AskLlmCard } from "#routes/tags/small-tags/-components/AskLlmCard";
import { storySmallTag, storyTagLibrary } from "#routes/tags/small-tags/-utils/story-small-tags";

const meta = {
  component: AskLlmCard,
  args: { library: storyTagLibrary, small: [storySmallTag] },
} satisfies Meta<typeof AskLlmCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Asking the LLM what to do with the small tags. */
export const Default: Story = {};
