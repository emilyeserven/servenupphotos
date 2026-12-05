import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageBody } from "#routes/books/$id/-components/PageBody";
import { NO_ACTIONS } from "#routes/books/$id/-utils/page-actions";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { PageSheet } from "@servenup/books-shared/src/components/PageSheet";
import { repeatedPhotos } from "@servenup/books-shared/src/utils/photo-book-order";

/** The sample book's first page's photos and captions, on its sheet. */
function Body() {
  return (
    <div className="w-[32rem]">
      <StoryBook>
        {(b) => (
          <PageSheet aspect={b.look.aspect}>
            <PageBody
              page={b.book.pages[0]!}
              index={0}
              number={1}
              repeated={repeatedPhotos(b.book)}
              {...b.look}
              actions={NO_ACTIONS}
            />
          </PageSheet>
        )}
      </StoryBook>
    </div>
  );
}

const meta = { component: Body } satisfies Meta<typeof Body>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A page's editable parts in its layout. */
export const Default: Story = {};
