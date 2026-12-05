import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DescriptionField } from "#routes/graph/-components/DescriptionField";

const meta = {
  component: DescriptionField,
  args: { value: "Which apertures go with which focal lengths.", onChange: fn() },
} satisfies Meta<typeof DescriptionField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A preset's description. */
export const Default: Story = {};
