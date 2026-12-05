import type { Meta, StoryObj } from "@storybook/react-vite";
import { FieldSection } from "#components/field-section";

const meta = {
  component: FieldSection,
  args: {
    title: "Location",
    summary: "Kyoto, Japan",
    defaultOpen: false,
    children: <p className="text-sm">The location fields.</p>,
  },
} satisfies Meta<typeof FieldSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A closed section showing its summary. */
export const Closed: Story = {};

/** An open section. */
export const Open: Story = { args: { defaultOpen: true } };
