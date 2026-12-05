import type { Meta, StoryObj } from "@storybook/react-vite";
import { MotionGraphic } from "#components/motion-graphic";

const meta = { component: MotionGraphic, args: { value: "1/30" } } satisfies Meta<
  typeof MotionGraphic
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A slow shutter speed, drawn blurred. */
export const Slow: Story = {};

/** A fast shutter speed, drawn sharp. */
export const Fast: Story = { args: { value: "1/2000" } };
