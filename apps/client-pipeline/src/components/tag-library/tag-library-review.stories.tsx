import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagLibraryReview } from "#components/tag-library/tag-library-review";
import { storyLibraryPreview } from "#utils/story-tag-library";

const meta = { component: TagLibraryReview, args: { preview: storyLibraryPreview } } satisfies Meta<
  typeof TagLibraryReview
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's changes to the tag library, to check before saving. */
export const Default: Story = {};
