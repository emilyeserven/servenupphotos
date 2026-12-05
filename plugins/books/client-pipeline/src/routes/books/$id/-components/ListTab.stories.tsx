import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListTab } from "#routes/books/$id/-components/ListTab";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's List tab. */
function List() {
  return <StoryBook>{(b) => <ListTab book={b.book} look={b.look} />}</StoryBook>;
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every photo in the book, page by page. */
export const Default: Story = {};
