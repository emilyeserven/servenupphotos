import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { InsertPagePoints } from "#routes/books/$id/-components/InsertPagePoints";
import { insertPoints } from "#routes/books/$id/-utils/photo-book-edit";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The insert buttons over the sample book's first pages. */
function Points() {
  return (
    <div className="relative h-64 w-[32rem] bg-neutral-800">
      <StoryBook>
        {(b) => (
          <InsertPagePoints
            points={b.views[1] ? insertPoints(b.views[1], b.used) : []}
            layouts={b.layouts}
            onInsert={fn()}
          />
        )}
      </StoryBook>
    </div>
  );
}

const meta = { component: Points } satisfies Meta<typeof Points>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The buttons that insert a page before, between or after the pages shown. */
export const Default: Story = {};
