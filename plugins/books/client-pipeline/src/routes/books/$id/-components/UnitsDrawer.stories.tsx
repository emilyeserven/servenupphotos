import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { UnitsDrawer } from "#routes/books/$id/-components/UnitsDrawer";
import { unitLayouts } from "#routes/books/$id/-utils/photo-book-layout-filter";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { bookTags } from "@servenup/books-shared/src/utils/photo-book-order";

/** The drawer of every page and spread made for the sample book. */
function Drawer({ open }: { open: boolean }) {
  return (
    <StoryBook>
      {(b) => (
        <UnitsDrawer
          units={b.units}
          inBook={new Set(b.used.map((unit) => unit.id))}
          look={b.look}
          onAdd={fn()}
          onTakeOut={fn()}
          onAddOther={fn()}
          onRemoveOther={fn()}
          onGenerate={fn()}
          generated={{ onChange: fn(), onTitle: fn() }}
          open={open}
          onOpen={fn()}
          tags={bookTags(b.book)}
          layouts={unitLayouts(b.book, b.units)}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Drawer, args: { open: true } } satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The drawer open, with its filters. */
export const Open: Story = {};

/** Closed to its bar. */
export const Closed: Story = { args: { open: false } };
