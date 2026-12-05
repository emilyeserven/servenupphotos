import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BookPreview } from "#routes/books/$id/-components/BookPreview";
import { insertPoints } from "#routes/books/$id/-utils/photo-book-edit";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { printedPages } from "@servenup/books-shared/src/utils/photo-book-order";

/** The Book tab's preview of the sample book, at its first pages. */
function Preview({ editMode }: { editMode: boolean }) {
  return (
    <StoryBook>
      {(b) => (
        <BookPreview
          views={b.views}
          at={1}
          onAt={fn()}
          look={b.look}
          total={printedPages(b.used).length}
          previewMode={false}
          onPreviewMode={fn()}
          book={b.book}
          update={b.update}
          editMode={editMode}
          onEditMode={fn()}
          inserting={{
            points: b.views[1] ? insertPoints(b.views[1], b.used) : [],
            layouts: b.layouts,
            onInsert: fn(),
          }}
          editingPage={null}
          onEditPage={fn()}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Preview, args: { editMode: false } } satisfies Meta<typeof Preview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two facing pages, with the controls to page through. */
export const Default: Story = {};

/** In Edit Mode, with the buttons that insert a page. */
export const EditMode: Story = { args: { editMode: true } };
