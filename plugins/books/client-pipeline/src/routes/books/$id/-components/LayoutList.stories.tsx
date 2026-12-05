import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LayoutList } from "#routes/books/$id/-components/LayoutList";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's layouts. */
function List() {
  return (
    <StoryBook>
      {(b) => (
        <LayoutList
          book={b.book}
          selected="full"
          onSelect={fn()}
          onCustomize={fn()}
          onHide={fn()}
          hiddenEverywhere={[]}
          standard={null}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The built-in layouts and the book's own, Full chosen. */
export const Default: Story = {};
