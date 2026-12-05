import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Field, NameAndOrder } from "#routes/graph/-components/EditorParts";

const meta = {
  component: NameAndOrder,
  args: { name: "Gear", order: 2, placeholder: "Technical details", onChange: fn() },
} satisfies Meta<typeof NameAndOrder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A preset's or group's name and order. */
export const Default: Story = {};

/** A labeled field around any input. */
export const LabeledField: Story = {
  render: () => (
    <Field label="Note">
      <input className="rounded-md border p-1 text-sm" defaultValue="Shown under the graph." />
    </Field>
  ),
};
