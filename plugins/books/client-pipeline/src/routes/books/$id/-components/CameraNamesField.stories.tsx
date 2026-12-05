import type { Meta, StoryObj } from "@storybook/react-vite";
import { CameraNamesField } from "#routes/books/$id/-components/CameraNamesField";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's camera names. */
function Names() {
  return (
    <StoryBook>
      {(b) => <CameraNamesField book={b.book} photos={b.photos} onChange={b.update} />}
    </StoryBook>
  );
}

const meta = { component: Names } satisfies Meta<typeof Names>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Each camera's name as the book's captions write it. */
export const Default: Story = {};
