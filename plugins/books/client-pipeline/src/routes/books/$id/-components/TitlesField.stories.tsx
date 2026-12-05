import type { Meta, StoryObj } from "@storybook/react-vite";
import { TitlesField } from "#routes/books/$id/-components/TitlesField";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's page titles setting. */
function Titles() {
  return <StoryBook>{(b) => <TitlesField book={b.book} onChange={b.update} />}</StoryBook>;
}

const meta = { component: Titles } satisfies Meta<typeof Titles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Whether the book shows page titles. */
export const Default: Story = {};
