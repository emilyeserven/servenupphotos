import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorFilter } from "#components/color-filter";
import { COLORS, type ColorName } from "#utils/photo-colors";

const counts = Object.fromEntries(COLORS.map((color, i) => [color, (i * 7) % 30])) as Record<
  ColorName,
  number
>;

const meta = { component: ColorFilter, args: { color: undefined, counts } } satisfies Meta<
  typeof ColorFilter
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every swatch with no color picked. */
export const Default: Story = {};

/** Blue picked. */
export const Picked: Story = { args: { color: "blue" } };
