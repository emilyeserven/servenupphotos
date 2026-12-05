import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AreaOptions } from "#components/face-pixelation/area-options";

const meta = {
  component: AreaOptions,
  args: {
    face: { x: 0.4, y: 0.3, width: 0.1, height: 0.12, blocks: 8 },
    onChange: fn(),
    disabled: false,
  },
} satisfies Meta<typeof AreaOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One area's options. */
export const Default: Story = {};
