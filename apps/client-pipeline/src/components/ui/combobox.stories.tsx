import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Combobox } from "#components/ui/combobox";

const options = [
  { value: "japan", label: "Japan", detail: "120 photos" },
  { value: "kyoto", label: "Kyoto", detail: "42 photos" },
  { value: "temples", label: "Temples", keywords: "shrines" },
  { value: "food", label: "Food" },
];

const meta = {
  component: Combobox,
  args: { options, value: [], onChange: fn(), placeholder: "Pick albums" },
} satisfies Meta<typeof Combobox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One choice, nothing picked. */
export const Single: Story = {};

/** Many choices, two picked as chips. */
export const Multiple: Story = { args: { multiple: true, value: ["japan", "kyoto"] } };

/** A box that can make a new choice from what's typed. */
export const WithCreate: Story = {
  args: { multiple: true, createLabel: (text) => `Make the album "${text}"`, onCreate: fn() },
};
