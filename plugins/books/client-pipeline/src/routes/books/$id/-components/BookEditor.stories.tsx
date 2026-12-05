import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { type BookPart, BookEditor } from "#routes/books/$id/-components/BookEditor";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The editor open at one of its tabs. */
function Editor({ part }: { part: BookPart }) {
  return (
    <StoryBook>
      {(b) => (
        <BookEditor saved={b.book} photos={b.photos} data={b.data} part={part} onRemoved={fn()} />
      )}
    </StoryBook>
  );
}

const meta = {
  component: Editor,
  args: { part: "info" },
  parameters: { route: { path: "/books/$id/$part", url: "/books/sample-book/info" } },
} satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Info tab. */
export const Info: Story = {};

/** The Book tab. */
export const Book: Story = { args: { part: "book" } };

/** The Cover tab. */
export const Cover: Story = { args: { part: "cover" } };
