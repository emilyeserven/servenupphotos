import type { Meta, StoryObj } from "@storybook/react-vite";
import { UnitSheets } from "#routes/books/$id/-components/UnitSheets";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's first spread in the book. */
function Sheets({ editing }: { editing: boolean }) {
  return (
    <StoryBook>
      {(b) => (
        <UnitSheets
          pages={b.views[1]?.pages ?? []}
          look={b.look}
          editing={editing ? { book: b.book, update: b.update } : undefined}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Sheets, args: { editing: false } } satisfies Meta<typeof Sheets>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two facing pages, only to look at. */
export const Default: Story = {};

/** With their photos to drag to other places. */
export const Editing: Story = { args: { editing: true } };
