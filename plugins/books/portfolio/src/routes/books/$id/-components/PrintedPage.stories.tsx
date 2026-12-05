import type { Meta, StoryObj } from "@storybook/react-vite";
import { publishedBooks } from "virtual:published-books";
import { PrintedPage } from "#routes/books/$id/-components/PrintedPage";
import { publishedLook } from "#routes/books/$id/-utils/published-book-look";

const look = publishedLook(publishedBooks[0]!);

const meta = {
  component: PrintedPage,
  args: { page: look.book.pages[0]!, look, side: "right" },
  decorators: [
    (Story) => (
      <div className="w-[32rem]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PrintedPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A page of the published book, as it's printed. */
export const Default: Story = {};
