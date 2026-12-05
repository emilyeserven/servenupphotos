import type { Meta, StoryObj } from "@storybook/react-vite";
import { BudgetFields } from "#routes/books/$id/-components/BudgetFields";
import { BudgetMeter } from "#routes/books/$id/-components/BudgetMeter";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's budget. */
function Budget() {
  return <StoryBook>{(b) => <BudgetFields book={b.book} onChange={b.update} />}</StoryBook>;
}

const meta = { component: Budget } satisfies Meta<typeof Budget>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What the book may cost and how much each page adds. */
export const Default: Story = {};

/** With the meter of what it costs now. */
export const WithMeter: Story = {
  render: () => (
    <StoryBook>
      {(b) => (
        <div className="flex flex-col gap-4">
          <BudgetFields book={b.book} onChange={b.update} />
          <BudgetMeter book={b.book} />
        </div>
      )}
    </StoryBook>
  ),
};
