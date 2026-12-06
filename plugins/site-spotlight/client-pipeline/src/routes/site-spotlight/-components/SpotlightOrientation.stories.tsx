import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SpotlightOrientationPicker } from "#routes/site-spotlight/-components/SpotlightOrientation";

const meta = {
  component: SpotlightOrientationPicker,
  args: { value: "screen", disabled: false, onPick: fn() },
} satisfies Meta<typeof SpotlightOrientationPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Matching the screen's orientation. */
export const Default: Story = {};

/** Any orientation. */
export const None: Story = { args: { value: "none" } };
