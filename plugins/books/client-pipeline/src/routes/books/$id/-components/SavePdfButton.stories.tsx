import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PdfButton, SavePdfButton } from "#routes/books/$id/-components/SavePdfButton";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** Save as PDF, for the sample book. */
function Save() {
  return (
    <StoryBook>{(b) => <SavePdfButton book={b.book} look={b.look} used={b.used} />}</StoryBook>
  );
}

const meta = { component: Save } satisfies Meta<typeof Save>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that saves the book as a PDF. */
export const Default: Story = {};

/** The button while the PDF is made. */
export const Busy: Story = {
  render: () => (
    <PdfButton
      busy
      disabled={false}
      text="Save as PDF"
      title="Save the book as a PDF"
      error={null}
      onClick={fn()}
    />
  ),
};
