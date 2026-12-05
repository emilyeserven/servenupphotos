import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GapPicker } from "#components/trip-lines/gap-picker";

const meta = { component: GapPicker, args: { gap: "walk", index: 0, onGap: fn() } } satisfies Meta<
  typeof GapPicker
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A walk between two photos. */
export const Default: Story = {};

/** A train between two photos. */
export const Train: Story = { args: { gap: "train" } };
