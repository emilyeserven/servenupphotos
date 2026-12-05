import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BookSettings, DeleteBookButton, NewBookForm } from "#components/BookSettings";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { bookAlbums } from "@servenup/client-pipeline/src/utils/book-album-photos";

/** The sample book's settings. */
function Settings() {
  return (
    <StoryBook>
      {(b) => (
        <BookSettings
          book={b.book}
          albums={bookAlbums(b.data)}
          templates={b.templates}
          template={b.template}
          onChange={b.update}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Settings } satisfies Meta<typeof Settings>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A book's name, album and caption template. */
export const Default: Story = {};

/** The form for a new book. */
export const NewBook: Story = {
  render: () => (
    <StoryBook>{(b) => <NewBookForm books={[b.book]} onCancel={fn()} onMade={fn()} />}</StoryBook>
  ),
};

/** The button that deletes a book, asking first. */
export const Delete: Story = {
  render: () => <StoryBook>{(b) => <DeleteBookButton book={b.book} onDeleted={fn()} />}</StoryBook>,
};
