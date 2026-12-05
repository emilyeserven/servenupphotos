import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "#components/ui/input";

const meta = {
  component: Input,
  args: { placeholder: "Title", className: "max-w-sm" },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An empty text field. */
export const Default: Story = {};

/** A field marked wrong. */
export const Invalid: Story = { args: { "aria-invalid": true, defaultValue: "???" } };

/** A disabled field. */
export const Disabled: Story = { args: { disabled: true, defaultValue: "Torii gates" } };
