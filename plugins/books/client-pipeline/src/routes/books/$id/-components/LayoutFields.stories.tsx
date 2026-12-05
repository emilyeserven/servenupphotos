import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Choices, LayoutFields } from "#routes/books/$id/-components/LayoutFields";
import { storyLayout } from "@servenup/books-shared/src/utils/story-book";

const meta = {
  component: LayoutFields,
  args: { look: storyLayout, onChange: fn() },
} satisfies Meta<typeof LayoutFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A made layout's settings. */
export const Default: Story = {};

/** A row of choices among them. */
export const ChoiceRow: Story = {
  render: () => (
    <Choices
      label="Arrange"
      value="row"
      options={[
        ["row", "Row"],
        ["column", "Column"],
      ]}
      onChange={fn()}
    />
  ),
};
