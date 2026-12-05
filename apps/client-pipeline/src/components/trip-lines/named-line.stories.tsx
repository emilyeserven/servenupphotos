import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NamedLine } from "#components/trip-lines/named-line";

const meta = {
  component: NamedLine,
  args: { placeholder: "Super HAGI", onName: fn() },
} satisfies Meta<typeof NamedLine>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Naming a line by hand. */
export const Default: Story = {};
