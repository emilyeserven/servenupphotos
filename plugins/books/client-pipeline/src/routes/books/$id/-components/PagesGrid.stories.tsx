import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PagesGrid } from "#routes/books/$id/-components/PagesGrid";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { photoUnitPositions } from "@servenup/books-shared/src/utils/photo-book-order";

/** The sample book's photo pages as a grid. */
function Grid() {
  return (
    <StoryBook>
      {(b) => (
        <PagesGrid
          units={b.units}
          inBook={new Set(b.used.map((unit) => unit.id))}
          look={b.look}
          onPlace={fn()}
          onOpen={fn()}
          positions={photoUnitPositions(b.book)}
          onMoveTo={fn()}
          onSetAlternates={fn()}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Grid } satisfies Meta<typeof Grid>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every photo page, small, to drag into order. */
export const Default: Story = {};
