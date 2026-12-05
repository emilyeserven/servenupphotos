import type { Meta, StoryObj } from "@storybook/react-vite";
import { HidePlaces } from "#routes/books/$id/-components/HidePlaces";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The place parts to hide on the sample book's first page. */
function Hide() {
  return (
    <StoryBook>
      {(b) => (
        <HidePlaces book={b.book} pages={b.units[0]?.pages ?? []} look={b.look} update={b.update} />
      )}
    </StoryBook>
  );
}

const meta = { component: Hide } satisfies Meta<typeof Hide>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The parts of each photo's place its caption can leave out. */
export const Default: Story = {};
