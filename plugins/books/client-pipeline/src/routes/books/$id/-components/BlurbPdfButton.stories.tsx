import type { Meta, StoryObj } from "@storybook/react-vite";
import { BlurbPdfButton } from "#routes/books/$id/-components/BlurbPdfButton";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** PDF for Blurb, for the sample book. */
function Pdf({ coverOnly }: { coverOnly: boolean }) {
  return (
    <StoryBook>
      {(b) => <BlurbPdfButton book={b.book} look={b.look} used={b.used} coverOnly={coverOnly} />}
    </StoryBook>
  );
}

const meta = { component: Pdf, args: { coverOnly: false } } satisfies Meta<typeof Pdf>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that saves the pages' PDF for Blurb. */
export const Pages: Story = {};

/** The cover's. */
export const Cover: Story = { args: { coverOnly: true } };
