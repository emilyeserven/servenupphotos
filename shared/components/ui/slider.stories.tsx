import type { Meta, StoryObj } from "@storybook/react-vite";
import { Slider } from "#components/ui/slider";

const meta = {
  component: Slider,
  args: { defaultValue: [40], min: 0, max: 100, step: 5, className: "w-64" },
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A slider with one handle. */
export const Default: Story = {};

/** A range with two handles. */
export const Range: Story = { args: { defaultValue: [20, 70] } };
