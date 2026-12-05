import type { Meta, StoryObj } from "@storybook/react-vite";
import { BlurbSizesField } from "#routes/books/$id/-components/BlurbSizesField";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's Blurb sizes. */
function Sizes() {
  return <StoryBook>{(b) => <BlurbSizesField book={b.book} onChange={b.update} />}</StoryBook>;
}

const meta = { component: Sizes } satisfies Meta<typeof Sizes>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Blurb's cover and spine sizes for the book. */
export const Default: Story = {};
