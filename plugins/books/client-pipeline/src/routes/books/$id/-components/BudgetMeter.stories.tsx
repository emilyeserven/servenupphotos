import type { Meta, StoryObj } from "@storybook/react-vite";
import { BudgetMeter } from "#routes/books/$id/-components/BudgetMeter";
import { storyBook } from "@servenup/books-shared/src/utils/story-book";

const meta = { component: BudgetMeter, args: { book: storyBook } } satisfies Meta<
  typeof BudgetMeter
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What the committed book costs against its budget. */
export const Default: Story = {};

/** Over a small budget. */
export const Over: Story = {
  args: { book: { ...storyBook, budget: { limit: 50, base: 40, perPage: 1 } } as typeof storyBook },
};
