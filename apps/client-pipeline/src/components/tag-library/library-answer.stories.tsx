import type { Meta, StoryObj } from "@storybook/react-vite";
import { LibraryAnswer } from "#components/tag-library/library-answer";

const meta = {
  component: LibraryAnswer,
  args: { send: { feature: "tag-library", prompt: () => "Look over the tags.", disabled: false } },
} satisfies Meta<typeof LibraryAnswer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The field for the LLM's answer. */
export const Default: Story = {};
