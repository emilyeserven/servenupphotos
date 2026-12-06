import type { Meta, StoryObj } from "@storybook/react-vite";
import { PruneTagReview } from "#components/PruneTagReview";
import { storyPrunePreview } from "#utils/story-tag-library";

const meta = { component: PruneTagReview, args: { preview: storyPrunePreview } } satisfies Meta<
  typeof PruneTagReview
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's tag changes, to check before saving. */
export const Default: Story = {};
