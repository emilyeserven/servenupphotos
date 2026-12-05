import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CaptionOverflowList } from "#routes/books/$id/-components/CaptionOverflowList";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The captions too long for their room in the sample book. */
function Overflow() {
  return (
    <StoryBook>
      {(b) => <CaptionOverflowList book={b.book} look={b.look} onShow={fn()} />}
    </StoryBook>
  );
}

const meta = { component: Overflow } satisfies Meta<typeof Overflow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Each caption that doesn't fit, with a link to its page. */
export const Default: Story = {};
