import type { Meta, StoryObj } from "@storybook/react-vite";
import { SizeFields } from "#routes/books/$id/-components/SizeFields";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's page size. */
function Size() {
  return <StoryBook>{(b) => <SizeFields book={b.book} onChange={b.update} />}</StoryBook>;
}

const meta = { component: Size } satisfies Meta<typeof Size>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The page's width, height and unit. */
export const Default: Story = {};
