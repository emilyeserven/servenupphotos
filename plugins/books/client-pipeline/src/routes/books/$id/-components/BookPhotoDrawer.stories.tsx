import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BookPhotoDrawer } from "#routes/books/$id/-components/BookPhotoDrawer";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The photo drawer of the sample book's album. */
function Drawer() {
  return (
    <StoryBook>
      {(b) => (
        <BookPhotoDrawer
          book={b.book}
          update={b.update}
          data={b.data}
          photos={b.photos}
          help="Drag a photo onto a page's place."
          onPick={fn()}
          onClose={fn()}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Drawer } satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The album's photos, to drag onto pages. */
export const Default: Story = {};
