import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookPage } from "#routes/books/$id/-components/BookPage";
import { NO_ACTIONS } from "#routes/books/$id/-utils/page-actions";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { repeatedPhotos } from "@servenup/books-shared/src/utils/photo-book-order";

/** The sample book's first page, as Photo Pages draws it. */
function Page() {
  return (
    <div className="w-[32rem]">
      <StoryBook>
        {(b) => (
          <BookPage
            page={b.book.pages[0]!}
            index={0}
            number={1}
            repeated={repeatedPhotos(b.book)}
            {...b.look}
            actions={NO_ACTIONS}
          />
        )}
      </StoryBook>
    </div>
  );
}

const meta = { component: Page } satisfies Meta<typeof Page>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A printed page with its photos and captions. */
export const Default: Story = {};
