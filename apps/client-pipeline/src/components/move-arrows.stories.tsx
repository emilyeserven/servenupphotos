import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MoveArrows } from "#components/move-arrows";

const meta = {
  component: MoveArrows,
  args: { name: "Japan", place: 1, last: false, onMove: fn() },
} satisfies Meta<typeof MoveArrows>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Arrows to move an entry up or down. */
export const Default: Story = {};

/** The first entry, which can only move down. */
export const First: Story = { args: { place: 0 } };
