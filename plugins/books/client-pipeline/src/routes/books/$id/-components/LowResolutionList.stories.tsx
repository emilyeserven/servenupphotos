import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LowResolutionList } from "#routes/books/$id/-components/LowResolutionList";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The photos too small for their place in the sample book. */
function LowResolution() {
  return (
    <StoryBook>
      {(b) => (
        <LowResolutionList
          book={b.book}
          photos={b.look.photos}
          printWidth={b.look.printWidth}
          onShow={fn()}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: LowResolution } satisfies Meta<typeof LowResolution>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Each photo that prints below 300 dpi, with a link to its page. */
export const Default: Story = {};
