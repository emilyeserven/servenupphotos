import type { Meta, StoryObj } from "@storybook/react-vite";
import { SaveSpreadImageButton } from "#routes/books/$id/-components/SaveSpreadImageButton";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { printedPages } from "@servenup/books-shared/src/utils/photo-book-order";

/** Save as image, for the sample book's first pages. */
function Save() {
  return (
    <StoryBook>
      {(b) =>
        b.views[1] ? (
          <SaveSpreadImageButton
            book={b.book}
            look={b.look}
            view={b.views[1]}
            at={1}
            total={printedPages(b.used).length}
          />
        ) : null
      }
    </StoryBook>
  );
}

const meta = { component: Save } satisfies Meta<typeof Save>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that saves the two pages shown as an image. */
export const Default: Story = {};
