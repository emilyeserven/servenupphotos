import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AddRowButton, RemoveRowButton } from "#components/caption-templates/row-buttons";

const meta = {
  component: AddRowButton,
  args: { label: "Add a place form", onClick: fn() },
} satisfies Meta<typeof AddRowButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that adds a row. */
export const Add: Story = {};

/** The button that removes one. */
export const Remove: Story = {
  render: (args) => <RemoveRowButton label="Remove the place form" onClick={args.onClick} />,
};
