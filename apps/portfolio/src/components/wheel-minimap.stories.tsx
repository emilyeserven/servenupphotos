import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { WheelMinimap } from "#components/wheel-minimap";

const meta = {
  component: WheelMinimap,
  args: {
    view: { zoom: 3, x: 0.4, y: 0.4 },
    points: Array.from({ length: 30 }, (_, i) => ({
      x: ((i * 37) % 100) / 100,
      y: ((i * 61) % 100) / 100,
    })),
    aspect: 1,
    background: <span className="absolute inset-0 rounded-full bg-muted" />,
    onChange: fn(),
    className: "size-32",
  },
} satisfies Meta<typeof WheelMinimap>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The minimap of a zoomed-in board, with the part in view boxed. */
export const Default: Story = {};
