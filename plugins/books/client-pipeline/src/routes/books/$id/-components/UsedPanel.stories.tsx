import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { UsedPanel } from "#routes/books/$id/-components/UsedPanel";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { pageNumbers } from "@servenup/books-shared/src/utils/photo-book-order";

/** The used spreads of the sample book. */
function Used({ collapsed }: { collapsed: boolean }) {
  return (
    <StoryBook>
      {(b) => (
        <UsedPanel
          units={b.used}
          shown={b.views[1]?.units ?? []}
          look={b.look}
          numbers={pageNumbers(b.book)}
          onShow={fn()}
          onPlace={fn()}
          onMove={fn()}
          onTakeOut={fn()}
          collapsed={collapsed}
          onCollapsed={fn()}
          onEdit={fn()}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Used, args: { collapsed: false } } satisfies Meta<typeof Used>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pages and spreads in the book, in order. */
export const Default: Story = {};

/** Collapsed to a strip. */
export const Collapsed: Story = { args: { collapsed: true } };
