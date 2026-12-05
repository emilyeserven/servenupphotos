import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlternatesControl } from "#routes/books/$id/-components/AlternatesControl";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The alternates of the sample book's first page. */
function Alternates() {
  return (
    <StoryBook>
      {(b) =>
        b.units[0] ? <AlternatesControl unit={b.units[0]} book={b.book} update={b.update} /> : null
      }
    </StoryBook>
  );
}

const meta = { component: Alternates } satisfies Meta<typeof Alternates>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pages this one is an alternate of. */
export const Default: Story = {};
