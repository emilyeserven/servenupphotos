import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SingleCombobox } from "#components/ui/single-combobox";

const meta = {
  component: SingleCombobox,
  args: {
    options: [
      { value: "xt5", label: "X-T5" },
      { value: "x100v", label: "X100V" },
      { value: "gr3", label: "GR III" },
    ],
    value: "",
    onChange: fn(),
    placeholder: "Pick a camera",
  },
} satisfies Meta<typeof SingleCombobox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing picked. */
export const Default: Story = {};

/** A camera picked. */
export const Picked: Story = { args: { value: "xt5" } };
