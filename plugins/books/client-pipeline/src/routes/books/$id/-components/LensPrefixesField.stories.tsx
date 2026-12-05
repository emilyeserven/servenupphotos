import type { Meta, StoryObj } from "@storybook/react-vite";
import { LensPrefixesField } from "#routes/books/$id/-components/LensPrefixesField";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's lens prefixes. */
function Prefixes() {
  return (
    <StoryBook>
      {(b) => <LensPrefixesField book={b.book} photos={b.photos} onChange={b.update} />}
    </StoryBook>
  );
}

const meta = { component: Prefixes } satisfies Meta<typeof Prefixes>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The start of each lens's name the captions leave out. */
export const Default: Story = {};
