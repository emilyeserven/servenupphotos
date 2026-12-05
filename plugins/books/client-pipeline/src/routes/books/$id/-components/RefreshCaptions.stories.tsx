import type { Meta, StoryObj } from "@storybook/react-vite";
import { RefreshCaptions } from "#routes/books/$id/-components/RefreshCaptions";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** Refreshing the sample book's captions. */
function Refresh() {
  return <StoryBook>{(b) => <RefreshCaptions book={b.book} onChange={b.update} />}</StoryBook>;
}

const meta = { component: Refresh } satisfies Meta<typeof Refresh>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Filling every caption in again from the template. */
export const Default: Story = {};
