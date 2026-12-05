import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { OrientationFilter } from "#components/orientation-filter";

const meta = {
  component: OrientationFilter,
  args: {
    orientation: undefined,
    counts: { horizontal: 120, vertical: 48, square: 6 },
    onChange: fn(),
  },
} satisfies Meta<typeof OrientationFilter>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every orientation with none picked. */
export const Default: Story = {};

/** Vertical picked. */
export const Vertical: Story = { args: { orientation: "vertical" } };
