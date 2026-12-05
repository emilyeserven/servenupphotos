import type { Meta, StoryObj } from "@storybook/react-vite";
import { publishedBooks } from "virtual:published-books";
import { BookColumn, ViewSheets } from "#routes/books/$id/-components/ViewSheets";
import { viewerViews } from "#routes/books/$id/-utils/book-viewer-views";
import { publishedLook } from "#routes/books/$id/-utils/published-book-look";

const look = publishedLook(publishedBooks[0]!);
const views = viewerViews(look.book);

const meta = {
  component: ViewSheets,
  args: { look, view: views[1]!, single: false },
  decorators: [
    (Story) => (
      <BookColumn look={look} single={false}>
        <Story />
      </BookColumn>
    ),
  ],
} satisfies Meta<typeof ViewSheets>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The book open at its first pages. */
export const Spread: Story = {};

/** Its front cover. */
export const Front: Story = { args: { view: views[0]! } };
