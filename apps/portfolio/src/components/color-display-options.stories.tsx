import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorDisplayOptions } from "#components/color-display-options";
import { DEFAULT_COLOR_DISPLAY } from "#utils/color-display";

const meta = {
  component: ColorDisplayOptions,
  args: { display: DEFAULT_COLOR_DISPLAY, mono: false },
} satisfies Meta<typeof ColorDisplayOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Color wheel's display options. */
export const Default: Story = {};

/** The options for the black-and-white chart. */
export const Mono: Story = { args: { mono: true } };
