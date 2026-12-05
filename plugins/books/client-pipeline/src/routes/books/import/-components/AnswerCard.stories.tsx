import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { AnswerCard } from "#routes/books/import/-components/AnswerCard";

/** The answer box, with the photo files to match. */
function Answer() {
  return <StoryBook>{(b) => <AnswerCard photos={b.photos} />}</StoryBook>;
}

const meta = { component: Answer } satisfies Meta<typeof Answer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The box for the LLM's answer. */
export const Default: Story = {};
