import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorLayoutControl } from "#components/color-layout-control";

const meta = { component: ColorLayoutControl, args: { layout: "wheel" } } satisfies Meta<
  typeof ColorLayoutControl
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The wheel picked. */
export const Wheel: Story = {};

/** Black and white picked. */
export const Mono: Story = { args: { layout: "mono" } };
