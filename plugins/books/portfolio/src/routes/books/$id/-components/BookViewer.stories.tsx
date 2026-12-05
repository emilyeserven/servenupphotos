import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { publishedBooks } from "virtual:published-books";
import { BookViewer } from "#routes/books/$id/-components/BookViewer";
import { singlePageViews, viewerViews } from "#routes/books/$id/-utils/book-viewer-views";
import { publishedLook } from "#routes/books/$id/-utils/published-book-look";

const look = publishedLook(publishedBooks[0]!);

const meta = {
  component: BookViewer,
  args: {
    look,
    views: viewerViews(look.book),
    single: false,
    at: 1,
    photo: undefined,
    onGo: fn(),
  },
  parameters: { route: { path: "/books/$id/", url: `/books/${look.book.id}/` } },
} satisfies Meta<typeof BookViewer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Book viewer open at the first pages. */
export const Spreads: Story = {};

/** One page at a time, as on a phone. */
export const Single: Story = { args: { single: true, views: singlePageViews(look.book) } };
