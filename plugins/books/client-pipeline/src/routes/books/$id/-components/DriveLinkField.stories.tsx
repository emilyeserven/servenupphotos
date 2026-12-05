import type { Meta, StoryObj } from "@storybook/react-vite";
import { DriveLinkField } from "#routes/books/$id/-components/DriveLinkField";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's Google Drive link. */
function Drive() {
  return <StoryBook>{(b) => <DriveLinkField book={b.book} onChange={b.update} />}</StoryBook>;
}

const meta = { component: Drive } satisfies Meta<typeof Drive>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The link to the book's folder of originals. */
export const Default: Story = {};
