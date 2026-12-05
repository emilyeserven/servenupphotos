import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookTab } from "#routes/books/$id/-components/BookTab";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's Book tab. */
function Book() {
  return <StoryBook>{(b) => <BookTab {...b} />}</StoryBook>;
}

const meta = { component: Book } satisfies Meta<typeof Book>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The preview, the used spreads and the drawer of pages. */
export const Default: Story = {};
