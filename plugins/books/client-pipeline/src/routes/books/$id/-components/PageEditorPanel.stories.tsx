import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PageEditorPanel } from "#routes/books/$id/-components/PageEditorPanel";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The side panel editing a page of the sample book. */
function Panel() {
  return (
    <StoryBook>
      {(b) => (
        <PageEditorPanel
          book={b.book}
          update={b.update}
          look={b.look}
          id={b.book.pages[0]!.id}
          onClose={fn()}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Panel } satisfies Meta<typeof Panel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The page editor beside the preview. */
export const Default: Story = {};
