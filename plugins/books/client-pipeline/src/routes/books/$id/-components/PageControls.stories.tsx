import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  InBookBadge,
  PageControls,
  UnitControls,
} from "#routes/books/$id/-components/PageControls";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The controls above the sample book's first page. */
function Controls() {
  return (
    <StoryBook>
      {(b) => (
        <PageControls
          page={b.book.pages[0]!}
          layouts={b.layouts}
          onName={fn()}
          onLayout={fn()}
          onTitle={fn()}
          onRemove={fn()}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Controls } satisfies Meta<typeof Controls>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A page's name, layout, title and remove button. */
export const Default: Story = {};

/** A page or spread's controls: linking, moving and whether it's in the book. */
export const Unit: Story = {
  render: () => (
    <UnitControls
      name="Kyoto"
      spread={false}
      inBook
      canLink
      place={2}
      last={false}
      onLink={fn()}
      onMove={fn()}
      extras={<InBookBadge />}
    />
  ),
};
