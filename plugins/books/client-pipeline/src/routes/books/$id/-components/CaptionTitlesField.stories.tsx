import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaptionTitlesField } from "#routes/books/$id/-components/CaptionTitlesField";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's caption titles setting. */
function Titles() {
  return <StoryBook>{(b) => <CaptionTitlesField book={b.book} onChange={b.update} />}</StoryBook>;
}

const meta = { component: Titles } satisfies Meta<typeof Titles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Whether captions start with the photo's title in bold. */
export const Default: Story = {};
