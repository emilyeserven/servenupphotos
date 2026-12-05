import type { Meta, StoryObj } from "@storybook/react-vite";
import { PortfolioField } from "#routes/books/$id/-components/PortfolioField";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's Show on portfolio setting. */
function Portfolio() {
  return <StoryBook>{(b) => <PortfolioField book={b.book} onChange={b.update} />}</StoryBook>;
}

const meta = { component: Portfolio } satisfies Meta<typeof Portfolio>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Whether the portfolio's Books page shows the book. */
export const Default: Story = {};
