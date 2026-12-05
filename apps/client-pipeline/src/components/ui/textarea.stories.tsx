import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "#components/ui/textarea";

const meta = {
  component: Textarea,
  args: { placeholder: "Comment", className: "max-w-md" },
} satisfies Meta<typeof Textarea>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An empty text box. */
export const Default: Story = {};

/** A text box with a comment written. */
export const Filled: Story = {
  args: { defaultValue: "We got up before sunrise to have the gates to ourselves." },
};
