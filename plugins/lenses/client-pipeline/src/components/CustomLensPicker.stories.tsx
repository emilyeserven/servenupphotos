import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CustomLensPicker } from "#components/CustomLensPicker";

const meta = {
  component: CustomLensPicker,
  args: {
    value: { customLens: null, manualAperture: false },
    onChange: fn(),
    disabled: false,
  },
} satisfies Meta<typeof CustomLensPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking a custom lens for a photo. */
export const Default: Story = {};

/** A lens that was removed, still shown as the photo's. */
export const Removed: Story = {
  args: { value: { customLens: "helios-44-2", manualAperture: false } },
};
