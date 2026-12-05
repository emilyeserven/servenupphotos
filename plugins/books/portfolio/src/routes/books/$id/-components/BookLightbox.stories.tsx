import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { publishedBooks } from "virtual:published-books";
import { BookLightbox } from "#routes/books/$id/-components/BookLightbox";
import { viewerViews } from "#routes/books/$id/-utils/book-viewer-views";
import { publishedLook } from "#routes/books/$id/-utils/published-book-look";

const look = publishedLook(publishedBooks[0]!);

const meta = {
  component: BookLightbox,
  args: {
    look,
    views: viewerViews(look.book),
    open: 0,
    onGo: fn(),
    at: 1,
    children: <p className="text-sm">The book's pages.</p>,
  },
  parameters: { route: { path: "/books/$id/", url: `/books/${look.book.id}/` } },
} satisfies Meta<typeof BookLightbox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The open view's first photo, large, over the pages. */
export const Open: Story = {};

/** Closed: only the pages. */
export const Closed: Story = { args: { open: undefined } };
