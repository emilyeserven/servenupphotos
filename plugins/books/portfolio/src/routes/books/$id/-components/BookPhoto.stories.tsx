import type { Meta, StoryObj } from "@storybook/react-vite";
import { publishedBooks } from "virtual:published-books";
import { BookPhoto } from "#routes/books/$id/-components/BookPhoto";
import { publishedLook } from "#routes/books/$id/-utils/published-book-look";

const look = publishedLook(publishedBooks[0]!);
const path = look.book.pages[0]?.slots[0]?.photo ?? "";

const meta = {
  component: BookPhoto,
  args: { photo: look.photo(path), alt: "The book's first photo.", shape: "landscape" },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BookPhoto>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo in a landscape place. */
export const Landscape: Story = {};

/** The same photo in a square place. */
export const Square: Story = { args: { shape: "square" } };

/** A place whose photo the portfolio doesn't have. */
export const Missing: Story = { args: { photo: undefined } };
