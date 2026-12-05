import type { Meta, StoryObj } from "@storybook/react-vite";
import { FieldLabel } from "#components/field-label";

const meta = {
  component: FieldLabel,
  args: { htmlFor: "title", children: "Title", help: "Shown under the photo on the portfolio." },
} satisfies Meta<typeof FieldLabel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A field's label with its help. */
export const Default: Story = {};
