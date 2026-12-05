import type { Meta, StoryObj } from "@storybook/react-vite";
import { SaveSpreadImagesButton } from "#routes/books/$id/-components/SaveSpreadImagesButton";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** Save all as images, for the sample book. */
function Save() {
  return (
    <StoryBook>
      {(b) => <SaveSpreadImagesButton book={b.book} look={b.look} used={b.used} />}
    </StoryBook>
  );
}

const meta = { component: Save } satisfies Meta<typeof Save>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that saves every spread as an image. */
export const Default: Story = {};
